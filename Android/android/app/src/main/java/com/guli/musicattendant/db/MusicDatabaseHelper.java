package com.guli.musicattendant.db;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.text.TextUtils;
import androidx.annotation.Nullable;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.guli.musicattendant.display.DisplayFrameRateUtils;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;

/**
 * Local SQLite storage mirroring the desktop five-table schema
 * with Android content URI and folder indexing extensions.
 */
public class MusicDatabaseHelper extends SQLiteOpenHelper {

    private static final String DATABASE_NAME = "guli_music.db";
    private static final int DATABASE_VERSION = 2;
    private static volatile MusicDatabaseHelper instance;

    public static MusicDatabaseHelper getInstance(Context context) {
        if (instance == null) {
            synchronized (MusicDatabaseHelper.class) {
                if (instance == null) {
                    instance = new MusicDatabaseHelper(context.getApplicationContext());
                }
            }
        }
        return instance;
    }

    private MusicDatabaseHelper(Context context) {
        super(context, DATABASE_NAME, null, DATABASE_VERSION);
    }

    @Override
    public void onConfigure(SQLiteDatabase db) {
        super.onConfigure(db);
        db.setForeignKeyConstraintsEnabled(true);
        db.enableWriteAheadLogging();
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL(
            "CREATE TABLE IF NOT EXISTS music (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "title TEXT NOT NULL," +
                "artist TEXT DEFAULT ''," +
                "album TEXT DEFAULT ''," +
                "duration REAL DEFAULT 0," +
                "file_path TEXT NOT NULL UNIQUE," +
                "content_uri TEXT," +
                "folder_path TEXT," +
                "file_size INTEGER DEFAULT 0," +
                "format TEXT," +
                "bitrate INTEGER," +
                "sample_rate INTEGER," +
                "cover_path TEXT," +
                "lyrics_path TEXT," +
                "lyrics_offset_ms INTEGER DEFAULT 0," +
                "play_count INTEGER DEFAULT 0," +
                "is_favorite INTEGER DEFAULT 0," +
                "favorited_at TEXT," +
                "hidden_from_local INTEGER DEFAULT 0," +
                "last_played_at TEXT," +
                "created_at TEXT DEFAULT (datetime('now', 'localtime'))," +
                "updated_at TEXT DEFAULT (datetime('now', 'localtime'))" +
                ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS playlist (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "name TEXT NOT NULL," +
                "description TEXT," +
                "cover_path TEXT," +
                "song_count INTEGER DEFAULT 0," +
                "created_at TEXT DEFAULT (datetime('now', 'localtime'))," +
                "updated_at TEXT DEFAULT (datetime('now', 'localtime'))" +
                ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS playlist_music (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "playlist_id INTEGER NOT NULL," +
                "music_id INTEGER NOT NULL," +
                "sort_order INTEGER DEFAULT 0," +
                "added_at TEXT DEFAULT (datetime('now', 'localtime'))," +
                "FOREIGN KEY (playlist_id) REFERENCES playlist(id) ON DELETE CASCADE," +
                "FOREIGN KEY (music_id) REFERENCES music(id) ON DELETE CASCADE," +
                "UNIQUE(playlist_id, music_id)" +
                ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS settings (" +
                "key TEXT PRIMARY KEY," +
                "value TEXT NOT NULL," +
                "updated_at TEXT DEFAULT (datetime('now', 'localtime'))" +
                ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS play_history (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "music_id INTEGER NOT NULL," +
                "played_at TEXT DEFAULT (datetime('now', 'localtime'))," +
                "FOREIGN KEY (music_id) REFERENCES music(id) ON DELETE CASCADE" +
                ")"
        );

        db.execSQL("CREATE INDEX IF NOT EXISTS idx_music_title ON music(title)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_music_artist ON music(artist)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_music_album ON music(album)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_music_folder ON music(folder_path)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_music_created_at ON music(created_at)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_playlist_music_pid ON playlist_music(playlist_id)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_play_history_mid ON play_history(music_id)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_play_history_at ON play_history(played_at)");

        insertDefaultSettings(db);
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        if (oldVersion < 2) {
            if (!hasColumn(db, "music", "favorited_at")) {
                db.execSQL("ALTER TABLE music ADD COLUMN favorited_at TEXT");
            }
            if (!hasColumn(db, "music", "lyrics_offset_ms")) {
                db.execSQL("ALTER TABLE music ADD COLUMN lyrics_offset_ms INTEGER DEFAULT 0");
            }
            db.execSQL(
                "UPDATE music SET favorited_at = updated_at WHERE is_favorite = 1 AND favorited_at IS NULL"
            );
            insertDefaultSettings(db);
        }
    }

    private boolean hasColumn(SQLiteDatabase db, String tableName, String columnName) {
        try (Cursor c = db.rawQuery("PRAGMA table_info(" + tableName + ")", null)) {
            int nameIdx = c.getColumnIndex("name");
            while (c.moveToNext()) {
                if (nameIdx >= 0 && columnName.equalsIgnoreCase(c.getString(nameIdx))) {
                    return true;
                }
            }
        }
        return false;
    }

    private void insertDefaultSettings(SQLiteDatabase db) {
        Map<String, String> defaults = getDefaultSettingsMap();
        for (Map.Entry<String, String> entry : defaults.entrySet()) {
            ContentValues cv = new ContentValues();
            cv.put("key", entry.getKey());
            cv.put("value", entry.getValue());
            db.insertWithOnConflict("settings", null, cv, SQLiteDatabase.CONFLICT_IGNORE);
        }
    }

    private Map<String, String> getDefaultSettingsMap() {
        Map<String, String> defaults = new HashMap<>();
        defaults.put("theme", "dark");
        defaults.put("splashTheme", "cosmic");
        defaults.put("volume", "0.85");
        defaults.put("playMode", "sequence");
        defaults.put("language", "zh-CN");
        defaults.put("fontSize", "14");
        defaults.put("visualizationStyle", "bars");
        defaults.put("visualizationFrameRate", String.valueOf(DisplayFrameRateUtils.DEFAULT_FRAME_RATE));
        defaults.put("rememberPlaybackStatus", "true");
        defaults.put("gaplessPlayback", "true");
        defaults.put("musicFolders", "[]");
        defaults.put("includedFolders", "[]");
        defaults.put("lyricsFolders", "[]");
        defaults.put("minScanDuration", "30");
        defaults.put("autoScan", "true");
        defaults.put("visualizerEnabled", "true");
        defaults.put("disableSplashScreen", "false");
        return defaults;
    }

    // ==================== Music Operations ====================

    public Set<String> getAllStoredPaths() {
        Set<String> paths = new HashSet<>();
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor cursor = db.rawQuery("SELECT file_path, content_uri FROM music", null)) {
            while (cursor.moveToNext()) {
                String filePath = cursor.getString(0);
                String contentUri = cursor.getString(1);
                if (filePath != null && !filePath.isEmpty()) {
                    paths.add(filePath);
                }
                if (contentUri != null && !contentUri.isEmpty()) {
                    paths.add(contentUri);
                }
            }
        }
        return paths;
    }

    public int insertTracksBatch(List<ContentValues> tracks) {
        if (tracks == null || tracks.isEmpty()) {
            return 0;
        }
        SQLiteDatabase db = getWritableDatabase();
        int inserted = 0;
        db.beginTransaction();
        try {
            for (ContentValues cv : tracks) {
                long rowId = db.insertWithOnConflict("music", null, cv, SQLiteDatabase.CONFLICT_IGNORE);
                if (rowId != -1) {
                    inserted++;
                }
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        return inserted;
    }

    public JSArray getAllMusic(String keyword, Boolean isFavorite, String folder, String orderBy, String order) {
        StringBuilder sql = new StringBuilder("SELECT * FROM music WHERE hidden_from_local = 0");
        List<String> args = new ArrayList<>();

        if (keyword != null && !keyword.trim().isEmpty()) {
            sql.append(" AND (title LIKE ? OR artist LIKE ? OR album LIKE ?)");
            String like = "%" + keyword.trim() + "%";
            args.add(like);
            args.add(like);
            args.add(like);
        }

        if (isFavorite != null) {
            sql.append(" AND is_favorite = ?");
            args.add(isFavorite ? "1" : "0");
        }

        if (folder != null && !folder.trim().isEmpty()) {
            sql.append(" AND folder_path = ?");
            args.add(folder.trim());
        }

        String safeOrderBy = sanitizeOrderBy(orderBy);
        String safeOrder = "ASC".equalsIgnoreCase(order) ? "ASC" : "DESC";
        sql.append(" ORDER BY ").append(safeOrderBy).append(" ").append(safeOrder);

        JSArray result = new JSArray();
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor cursor = db.rawQuery(sql.toString(), args.toArray(new String[0]))) {
            while (cursor.moveToNext()) {
                result.put(cursorToMusicObject(cursor));
            }
        }
        return result;
    }

    private String sanitizeOrderBy(String orderBy) {
        if (orderBy == null) return "created_at";
        switch (orderBy) {
            case "title":
            case "artist":
            case "album":
            case "duration":
            case "play_count":
            case "created_at":
                return orderBy;
            default:
                return "created_at";
        }
    }

    public JSObject getMusicById(long id) {
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor cursor = db.rawQuery("SELECT * FROM music WHERE id = ?", new String[] { String.valueOf(id) })) {
            if (cursor.moveToFirst()) {
                return cursorToMusicObject(cursor);
            }
        }
        return null;
    }

    public boolean updateMusic(long id, String title, String artist, String album, String coverPath, String lyricsPath) {
        ContentValues cv = new ContentValues();
        if (title != null) cv.put("title", title);
        if (artist != null) cv.put("artist", artist);
        if (album != null) cv.put("album", album);
        if (coverPath != null) cv.put("cover_path", coverPath);
        if (lyricsPath != null) cv.put("lyrics_path", lyricsPath);
        if (cv.size() == 0) return false;

        SQLiteDatabase db = getWritableDatabase();
        db.execSQL(
            "UPDATE music SET " + buildUpdateClause(cv) + ", updated_at = datetime('now', 'localtime') WHERE id = ?",
            appendId(cv, id)
        );
        return true;
    }

    private String buildUpdateClause(ContentValues cv) {
        StringBuilder sb = new StringBuilder();
        boolean first = true;
        for (String key : cv.keySet()) {
            if (!first) sb.append(", ");
            sb.append(key).append(" = ?");
            first = false;
        }
        return sb.toString();
    }

    private Object[] appendId(ContentValues cv, long id) {
        Object[] args = new Object[cv.size() + 1];
        int idx = 0;
        for (String key : cv.keySet()) {
            args[idx++] = cv.get(key);
        }
        args[idx] = id;
        return args;
    }

    public void updateLyricsPath(long id, String lyricsPath) {
        SQLiteDatabase db = getWritableDatabase();
        db.execSQL(
            "UPDATE music SET lyrics_path = ?, updated_at = datetime('now', 'localtime') WHERE id = ?",
            new Object[] { lyricsPath, id }
        );
    }

    public int updateLyricsOffset(long id, int offsetMs) {
        int clamped = Math.max(-30000, Math.min(30000, offsetMs));
        SQLiteDatabase db = getWritableDatabase();
        db.execSQL(
            "UPDATE music SET lyrics_offset_ms = ?, updated_at = datetime('now', 'localtime') WHERE id = ?",
            new Object[] { clamped, id }
        );
        return clamped;
    }

    public void clearLyricsPath(long id) {
        SQLiteDatabase db = getWritableDatabase();
        db.execSQL(
            "UPDATE music SET lyrics_path = NULL, lyrics_offset_ms = 0, updated_at = datetime('now', 'localtime') WHERE id = ?",
            new Object[] { id }
        );
    }

    public long findTrackIdByPathOrUri(String filePath, String contentUri) {
        SQLiteDatabase db = getReadableDatabase();
        if (filePath != null && !filePath.isEmpty()) {
            try (Cursor c = db.rawQuery("SELECT id FROM music WHERE file_path = ? LIMIT 1", new String[] { filePath })) {
                if (c.moveToFirst()) return c.getLong(0);
            }
        }
        if (contentUri != null && !contentUri.isEmpty()) {
            try (Cursor c = db.rawQuery("SELECT id FROM music WHERE content_uri = ? LIMIT 1", new String[] { contentUri })) {
                if (c.moveToFirst()) return c.getLong(0);
            }
        }
        return -1L;
    }

    public List<TrackLyricsStub> getAllTracksForLyricsMatch() {
        List<TrackLyricsStub> list = new ArrayList<>();
        SQLiteDatabase db = getReadableDatabase();
        try (
            Cursor c = db.rawQuery(
                "SELECT id, title, artist, file_path, content_uri, lyrics_path FROM music ORDER BY id ASC",
                null
            )
        ) {
            while (c.moveToNext()) {
                list.add(
                    new TrackLyricsStub(
                        c.getLong(0),
                        c.getString(1),
                        c.getString(2),
                        c.getString(3),
                        c.getString(4),
                        c.getString(5)
                    )
                );
            }
        }
        return list;
    }

    public Map<String, Long> getMissingLyricsTrackIdsByPath() {
        Map<String, Long> map = new HashMap<>();
        SQLiteDatabase db = getReadableDatabase();
        try (
            Cursor c = db.rawQuery(
                "SELECT id, file_path, content_uri FROM music WHERE lyrics_path IS NULL OR TRIM(lyrics_path) = ''",
                null
            )
        ) {
            while (c.moveToNext()) {
                long id = c.getLong(0);
                String filePath = c.getString(1);
                String contentUri = c.getString(2);
                if (filePath != null && !filePath.isEmpty()) {
                    map.put(filePath, id);
                }
                if (contentUri != null && !contentUri.isEmpty()) {
                    map.put(contentUri, id);
                }
            }
        }
        return map;
    }

    public boolean deleteMusic(long id) {
        SQLiteDatabase db = getWritableDatabase();
        return db.delete("music", "id = ?", new String[] { String.valueOf(id) }) > 0;
    }

    public int deleteMusicBatch(List<Long> ids) {
        if (ids == null || ids.isEmpty()) return 0;
        SQLiteDatabase db = getWritableDatabase();
        String placeholders = TextUtils.join(",", Collections.nCopies(ids.size(), "?"));
        String[] args = new String[ids.size()];
        for (int i = 0; i < ids.size(); i++) {
            args[i] = String.valueOf(ids.get(i));
        }
        return db.delete("music", "id IN (" + placeholders + ")", args);
    }

    public boolean hideFromLocal(long id) {
        SQLiteDatabase db = getWritableDatabase();
        db.execSQL("UPDATE music SET hidden_from_local = 1 WHERE id = ?", new Object[] { id });
        return true;
    }

    public int hideFromLocalBatch(List<Long> ids) {
        if (ids == null || ids.isEmpty()) return 0;
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            for (Long id : ids) {
                db.execSQL("UPDATE music SET hidden_from_local = 1 WHERE id = ?", new Object[] { id });
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        return ids.size();
    }

    public int unhideAllFromLocal() {
        SQLiteDatabase db = getWritableDatabase();
        int count = 0;
        try (Cursor c = db.rawQuery("SELECT COUNT(*) FROM music WHERE hidden_from_local = 1", null)) {
            if (c.moveToFirst()) count = c.getInt(0);
        }
        if (count > 0) {
            db.execSQL("UPDATE music SET hidden_from_local = 0 WHERE hidden_from_local = 1");
        }
        return count;
    }

    @Nullable
    public Boolean toggleFavorite(long id) {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            int current = 0;
            try (
                Cursor c = db.rawQuery(
                    "SELECT COALESCE(is_favorite, 0) FROM music WHERE id = ?",
                    new String[] { String.valueOf(id) }
                )
            ) {
                if (c.moveToFirst()) {
                    current = c.getInt(0);
                } else {
                    return null;
                }
            }
            int next = current == 1 ? 0 : 1;
            if (next == 1) {
                db.execSQL(
                    "UPDATE music SET is_favorite = 1, favorited_at = datetime('now', 'localtime'), updated_at = datetime('now', 'localtime') WHERE id = ?",
                    new Object[] { id }
                );
            } else {
                db.execSQL(
                    "UPDATE music SET is_favorite = 0, favorited_at = NULL, updated_at = datetime('now', 'localtime') WHERE id = ?",
                    new Object[] { id }
                );
            }
            db.setTransactionSuccessful();
            return next == 1;
        } finally {
            db.endTransaction();
        }
    }

    @Nullable
    public Boolean setFavorite(long id, boolean isFavorite) {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            if (isFavorite) {
                db.execSQL(
                    "UPDATE music SET is_favorite = 1, " +
                    "favorited_at = CASE WHEN COALESCE(is_favorite, 0) = 0 THEN datetime('now', 'localtime') ELSE COALESCE(favorited_at, datetime('now', 'localtime')) END, " +
                    "updated_at = datetime('now', 'localtime') WHERE id = ?",
                    new Object[] { id }
                );
            } else {
                db.execSQL(
                    "UPDATE music SET is_favorite = 0, favorited_at = NULL, updated_at = datetime('now', 'localtime') WHERE id = ?",
                    new Object[] { id }
                );
            }
            Boolean result = null;
            try (Cursor c = db.rawQuery("SELECT COALESCE(is_favorite, 0) FROM music WHERE id = ?", new String[] { String.valueOf(id) })) {
                if (c.moveToFirst()) {
                    result = c.getInt(0) == 1;
                }
            }
            db.setTransactionSuccessful();
            return result;
        } finally {
            db.endTransaction();
        }
    }

    public int setFavoriteBatch(List<Long> ids, boolean isFavorite) {
        if (ids == null || ids.isEmpty()) return 0;
        SQLiteDatabase db = getWritableDatabase();
        int updated = 0;
        String sql = isFavorite
            ? "UPDATE music SET is_favorite = 1, favorited_at = datetime('now', 'localtime'), updated_at = datetime('now', 'localtime') WHERE id = ? AND COALESCE(is_favorite, 0) != 1"
            : "UPDATE music SET is_favorite = 0, favorited_at = NULL, updated_at = datetime('now', 'localtime') WHERE id = ? AND COALESCE(is_favorite, 0) != 0";
        db.beginTransaction();
        try {
            android.database.sqlite.SQLiteStatement stmt = db.compileStatement(sql);
            try {
                for (Long id : ids) {
                    if (id == null || id <= 0) continue;
                    stmt.clearBindings();
                    stmt.bindLong(1, id);
                    updated += stmt.executeUpdateDelete();
                }
            } finally {
                stmt.close();
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        return updated;
    }

    public void incrementPlayCount(long id) {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            db.execSQL(
                "UPDATE music SET play_count = play_count + 1, last_played_at = datetime('now', 'localtime') WHERE id = ?",
                new Object[] { id }
            );
            db.execSQL("INSERT INTO play_history (music_id) VALUES (?)", new Object[] { id });
            db.execSQL(
                "DELETE FROM play_history WHERE id <= (SELECT id FROM play_history ORDER BY id DESC LIMIT 1 OFFSET 2000)"
            );
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    public JSArray getFavorites() {
        JSArray result = new JSArray();
        SQLiteDatabase db = getReadableDatabase();
        try (
            Cursor c = db.rawQuery(
                "SELECT * FROM music WHERE is_favorite = 1 ORDER BY COALESCE(favorited_at, updated_at) DESC, id DESC",
                null
            )
        ) {
            while (c.moveToNext()) {
                result.put(cursorToMusicObject(c));
            }
        }
        return result;
    }

    public JSArray getRecentlyPlayed(int limit) {
        JSArray result = new JSArray();
        SQLiteDatabase db = getReadableDatabase();
        String sql =
            "SELECT m.* FROM music m " +
            "WHERE m.last_played_at IS NOT NULL " +
            "ORDER BY m.last_played_at DESC, " +
            "(SELECT COALESCE(MAX(ph.id), 0) FROM play_history ph WHERE ph.music_id = m.id) DESC, " +
            "m.id DESC " +
            "LIMIT ?";
        try (Cursor c = db.rawQuery(sql, new String[] { String.valueOf(limit) })) {
            while (c.moveToNext()) {
                result.put(cursorToMusicObject(c));
            }
        }
        return result;
    }

    public void removeRecentlyPlayed(List<Long> ids) {
        if (ids == null || ids.isEmpty()) return;
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            for (Long id : ids) {
                db.execSQL("UPDATE music SET last_played_at = NULL WHERE id = ?", new Object[] { id });
                db.execSQL("DELETE FROM play_history WHERE music_id = ?", new Object[] { id });
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    public void clearRecentlyPlayed() {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            db.execSQL("UPDATE music SET last_played_at = NULL");
            db.execSQL("DELETE FROM play_history");
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    // ==================== Playlist Operations ====================

    public JSArray getAllPlaylists() {
        JSArray result = new JSArray();
        SQLiteDatabase db = getReadableDatabase();
        String sql =
            "SELECT p.*, " +
            "(SELECT COUNT(*) FROM playlist_music pm WHERE pm.playlist_id = p.id) AS actual_song_count, " +
            "(SELECT m.cover_path FROM music m INNER JOIN playlist_music pm ON m.id = pm.music_id " +
            " WHERE pm.playlist_id = p.id AND m.cover_path IS NOT NULL AND m.cover_path != '' " +
            " ORDER BY pm.sort_order ASC, pm.added_at ASC LIMIT 1) AS first_cover " +
            "FROM playlist p ORDER BY p.updated_at DESC, p.created_at DESC, p.id DESC";
        try (Cursor c = db.rawQuery(sql, null)) {
            while (c.moveToNext()) {
                result.put(cursorToPlaylistObject(c));
            }
        }
        return result;
    }

    public JSObject getPlaylistById(long id) {
        SQLiteDatabase db = getReadableDatabase();
        String sql =
            "SELECT p.*, " +
            "(SELECT COUNT(*) FROM playlist_music pm WHERE pm.playlist_id = p.id) AS actual_song_count, " +
            "(SELECT m.cover_path FROM music m INNER JOIN playlist_music pm ON m.id = pm.music_id " +
            " WHERE pm.playlist_id = p.id AND m.cover_path IS NOT NULL AND m.cover_path != '' " +
            " ORDER BY pm.sort_order ASC, pm.added_at ASC LIMIT 1) AS first_cover " +
            "FROM playlist p WHERE p.id = ?";
        try (Cursor c = db.rawQuery(sql, new String[] { String.valueOf(id) })) {
            if (c.moveToFirst()) {
                return cursorToPlaylistObject(c);
            }
        }
        return null;
    }

    public long createPlaylist(String name, String description, String coverPath) {
        SQLiteDatabase db = getWritableDatabase();
        ContentValues cv = new ContentValues();
        cv.put("name", name);
        if (description != null) cv.put("description", description);
        if (coverPath != null) cv.put("cover_path", coverPath);
        return db.insert("playlist", null, cv);
    }

    public boolean updatePlaylist(long id, String name, String description, String coverPath) {
        ContentValues cv = new ContentValues();
        if (name != null) cv.put("name", name);
        if (description != null) cv.put("description", description);
        if (coverPath != null) cv.put("cover_path", coverPath);
        if (cv.size() == 0) return false;
        SQLiteDatabase db = getWritableDatabase();
        db.execSQL(
            "UPDATE playlist SET " + buildUpdateClause(cv) + ", updated_at = datetime('now', 'localtime') WHERE id = ?",
            appendId(cv, id)
        );
        return true;
    }

    public boolean deletePlaylist(long id) {
        SQLiteDatabase db = getWritableDatabase();
        return db.delete("playlist", "id = ?", new String[] { String.valueOf(id) }) > 0;
    }

    public JSArray getPlaylistMusic(long playlistId) {
        JSArray result = new JSArray();
        SQLiteDatabase db = getReadableDatabase();
        String sql =
            "SELECT m.* FROM music m " +
            "INNER JOIN playlist_music pm ON m.id = pm.music_id " +
            "WHERE pm.playlist_id = ? " +
            "ORDER BY pm.sort_order ASC, pm.added_at ASC";
        try (Cursor c = db.rawQuery(sql, new String[] { String.valueOf(playlistId) })) {
            while (c.moveToNext()) {
                result.put(cursorToMusicObject(c));
            }
        }
        return result;
    }

    public boolean addMusicToPlaylist(long playlistId, long musicId) {
        SQLiteDatabase db = getWritableDatabase();
        int maxOrder = 0;
        try (
            Cursor c = db.rawQuery(
                "SELECT COALESCE(MAX(sort_order), 0) FROM playlist_music WHERE playlist_id = ?",
                new String[] { String.valueOf(playlistId) }
            )
        ) {
            if (c.moveToFirst()) maxOrder = c.getInt(0);
        }
        ContentValues cv = new ContentValues();
        cv.put("playlist_id", playlistId);
        cv.put("music_id", musicId);
        cv.put("sort_order", maxOrder + 1);
        long res = db.insertWithOnConflict("playlist_music", null, cv, SQLiteDatabase.CONFLICT_IGNORE);
        if (res != -1) {
            touchPlaylistMetadata(db, playlistId);
            return true;
        }
        return false;
    }

    public int addMusicBatchToPlaylist(long playlistId, List<Long> musicIds) {
        if (musicIds == null || musicIds.isEmpty()) return 0;
        SQLiteDatabase db = getWritableDatabase();
        int added = 0;
        db.beginTransaction();
        try {
            int order = 0;
            try (
                Cursor c = db.rawQuery(
                    "SELECT COALESCE(MAX(sort_order), 0) FROM playlist_music WHERE playlist_id = ?",
                    new String[] { String.valueOf(playlistId) }
                )
            ) {
                if (c.moveToFirst()) order = c.getInt(0);
            }
            for (Long mid : musicIds) {
                ContentValues cv = new ContentValues();
                cv.put("playlist_id", playlistId);
                cv.put("music_id", mid);
                cv.put("sort_order", ++order);
                long res = db.insertWithOnConflict("playlist_music", null, cv, SQLiteDatabase.CONFLICT_IGNORE);
                if (res != -1) added++;
            }
            if (added > 0) {
                touchPlaylistMetadata(db, playlistId);
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        return added;
    }

    public boolean removeMusicFromPlaylist(long playlistId, long musicId) {
        SQLiteDatabase db = getWritableDatabase();
        int deleted = db.delete(
            "playlist_music",
            "playlist_id = ? AND music_id = ?",
            new String[] { String.valueOf(playlistId), String.valueOf(musicId) }
        );
        if (deleted > 0) {
            touchPlaylistMetadata(db, playlistId);
            return true;
        }
        return false;
    }

    public int removeMusicBatchFromPlaylist(long playlistId, List<Long> musicIds) {
        if (musicIds == null || musicIds.isEmpty()) return 0;
        List<Long> uniqueIds = new ArrayList<>(new java.util.LinkedHashSet<>(musicIds));
        SQLiteDatabase db = getWritableDatabase();
        int deleted = 0;
        db.beginTransaction();
        try {
            final int chunkSize = 500;
            for (int start = 0; start < uniqueIds.size(); start += chunkSize) {
                int end = Math.min(uniqueIds.size(), start + chunkSize);
                List<Long> sub = uniqueIds.subList(start, end);
                String placeholders = TextUtils.join(",", Collections.nCopies(sub.size(), "?"));
                String[] args = new String[sub.size() + 1];
                args[0] = String.valueOf(playlistId);
                for (int i = 0; i < sub.size(); i++) {
                    args[i + 1] = String.valueOf(sub.get(i));
                }
                deleted += db.delete(
                    "playlist_music",
                    "playlist_id = ? AND music_id IN (" + placeholders + ")",
                    args
                );
            }
            if (deleted > 0) {
                touchPlaylistMetadata(db, playlistId);
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        return deleted;
    }

    public int clearPlaylist(long playlistId) {
        SQLiteDatabase db = getWritableDatabase();
        int deleted = db.delete("playlist_music", "playlist_id = ?", new String[] { String.valueOf(playlistId) });
        if (deleted > 0) {
            touchPlaylistMetadata(db, playlistId);
        }
        return deleted;
    }

    public void updatePlaylistOrder(long playlistId, List<Long> musicIds) {
        if (musicIds == null) return;
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            for (int i = 0; i < musicIds.size(); i++) {
                db.execSQL(
                    "UPDATE playlist_music SET sort_order = ? WHERE playlist_id = ? AND music_id = ?",
                    new Object[] { i, playlistId, musicIds.get(i) }
                );
            }
            touchPlaylistMetadata(db, playlistId);
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    public JSObject getPlaylistMatchCounts(List<Long> musicIds) {
        JSObject counts = new JSObject();
        if (musicIds == null || musicIds.isEmpty()) {
            return counts;
        }
        List<Long> uniqueIds = new ArrayList<>(new java.util.LinkedHashSet<>(musicIds));
        Map<Long, Integer> countMap = new HashMap<>();
        SQLiteDatabase db = getReadableDatabase();
        final int chunkSize = 500;
        for (int start = 0; start < uniqueIds.size(); start += chunkSize) {
            int end = Math.min(uniqueIds.size(), start + chunkSize);
            List<Long> sub = uniqueIds.subList(start, end);
            String placeholders = TextUtils.join(",", Collections.nCopies(sub.size(), "?"));
            String[] args = new String[sub.size()];
            for (int i = 0; i < sub.size(); i++) {
                args[i] = String.valueOf(sub.get(i));
            }
            String sql =
                "SELECT playlist_id, COUNT(DISTINCT music_id) FROM playlist_music " +
                "WHERE music_id IN (" + placeholders + ") GROUP BY playlist_id";
            try (Cursor c = db.rawQuery(sql, args)) {
                while (c.moveToNext()) {
                    long pid = c.getLong(0);
                    int cnt = c.getInt(1);
                    Integer prev = countMap.get(pid);
                    countMap.put(pid, (prev != null ? prev : 0) + cnt);
                }
            }
        }
        for (Map.Entry<Long, Integer> entry : countMap.entrySet()) {
            counts.put(String.valueOf(entry.getKey()), entry.getValue());
        }
        return counts;
    }

    private void touchPlaylistMetadata(SQLiteDatabase db, long playlistId) {
        db.execSQL(
            "UPDATE playlist SET " +
            "song_count = (SELECT COUNT(*) FROM playlist_music WHERE playlist_id = ?), " +
            "updated_at = datetime('now', 'localtime') " +
            "WHERE id = ?",
            new Object[] { playlistId, playlistId }
        );
    }

    public boolean isMusicInPlaylist(long playlistId, long musicId) {
        SQLiteDatabase db = getReadableDatabase();
        try (
            Cursor c = db.rawQuery(
                "SELECT 1 FROM playlist_music WHERE playlist_id = ? AND music_id = ? LIMIT 1",
                new String[] { String.valueOf(playlistId), String.valueOf(musicId) }
            )
        ) {
            return c.moveToFirst();
        }
    }

    // ==================== Settings Operations ====================

    public JSObject getAllSettings() {
        Map<String, String> raw = new HashMap<>(getDefaultSettingsMap());
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor c = db.rawQuery("SELECT key, value FROM settings", null)) {
            while (c.moveToNext()) {
                raw.put(c.getString(0), c.getString(1));
            }
        }

        JSObject out = new JSObject();
        for (Map.Entry<String, String> entry : raw.entrySet()) {
            putParsedSetting(out, entry.getKey(), entry.getValue());
        }
        return out;
    }

    public void setSettings(JSObject settings) {
        if (settings == null) return;
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            Iterator<String> keys = settings.keys();
            while (keys.hasNext()) {
                String key = keys.next();
                Object val = settings.opt(key);
                if (val == null) continue;
                String serialized = val.toString();
                if ("visualizationFrameRate".equals(key)) {
                    double parsed;
                    if (val instanceof Number) {
                        parsed = ((Number) val).doubleValue();
                    } else {
                        try {
                            parsed = Double.parseDouble(serialized);
                        } catch (NumberFormatException e) {
                            parsed = DisplayFrameRateUtils.DEFAULT_FRAME_RATE;
                        }
                    }
                    serialized = String.valueOf(DisplayFrameRateUtils.normalizeFrameRate(parsed));
                }
                db.execSQL(
                    "INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now', 'localtime')) " +
                    "ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
                    new Object[] { key, serialized }
                );
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    public void resetSettings() {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            db.execSQL("DELETE FROM settings");
            insertDefaultSettings(db);
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    private void putParsedSetting(JSObject out, String key, String value) {
        switch (key) {
            case "volume":
            case "fontSize":
            case "minScanDuration":
                try {
                    out.put(key, Double.parseDouble(value));
                } catch (NumberFormatException e) {
                    out.put(key, 0);
                }
                break;
            case "visualizationFrameRate":
                try {
                    out.put(key, DisplayFrameRateUtils.normalizeFrameRate(Double.parseDouble(value)));
                } catch (NumberFormatException e) {
                    out.put(key, DisplayFrameRateUtils.DEFAULT_FRAME_RATE);
                }
                break;
            case "rememberPlaybackStatus":
            case "gaplessPlayback":
            case "autoScan":
            case "visualizerEnabled":
            case "disableSplashScreen":
                out.put(key, "true".equalsIgnoreCase(value) || "1".equals(value));
                break;
            case "musicFolders":
            case "includedFolders":
            case "lyricsFolders":
                try {
                    out.put(key, new JSONArray(value));
                } catch (Exception e) {
                    out.put(key, new JSONArray());
                }
                break;
            case "theme":
                out.put(key, "light".equals(value) ? "light" : "dark");
                break;
            case "splashTheme":
                if ("cosmic".equals(value)
                        || "emerald".equals(value)
                        || "silicon".equals(value)
                        || "ethereal".equals(value)) {
                    out.put(key, value);
                } else {
                    out.put(key, "cosmic");
                }
                break;
            default:
                out.put(key, value);
                break;
        }
    }

    // ==================== Cursor Mappers ====================

    private JSObject cursorToMusicObject(Cursor c) {
        JSObject obj = new JSObject();
        obj.put("id", c.getLong(c.getColumnIndexOrThrow("id")));
        obj.put("title", c.getString(c.getColumnIndexOrThrow("title")));
        obj.put("artist", c.getString(c.getColumnIndexOrThrow("artist")));
        obj.put("album", c.getString(c.getColumnIndexOrThrow("album")));
        obj.put("duration", c.getDouble(c.getColumnIndexOrThrow("duration")));
        obj.put("file_path", c.getString(c.getColumnIndexOrThrow("file_path")));
        obj.put("content_uri", getNullableString(c, "content_uri"));
        obj.put("folder_path", getNullableString(c, "folder_path"));
        obj.put("file_size", c.getLong(c.getColumnIndexOrThrow("file_size")));
        obj.put("format", getNullableString(c, "format"));
        obj.put("bitrate", getNullableInt(c, "bitrate"));
        obj.put("sample_rate", getNullableInt(c, "sample_rate"));
        obj.put("cover_path", getNullableString(c, "cover_path"));
        obj.put("lyrics_path", getNullableString(c, "lyrics_path"));
        obj.put("lyrics_offset_ms", getNullableIntOrZero(c, "lyrics_offset_ms"));
        obj.put("play_count", c.getInt(c.getColumnIndexOrThrow("play_count")));
        obj.put("is_favorite", c.getInt(c.getColumnIndexOrThrow("is_favorite")));
        obj.put("favorited_at", getNullableString(c, "favorited_at"));
        obj.put("last_played_at", getNullableString(c, "last_played_at"));
        obj.put("created_at", c.getString(c.getColumnIndexOrThrow("created_at")));
        obj.put("updated_at", c.getString(c.getColumnIndexOrThrow("updated_at")));
        return obj;
    }

    private JSObject cursorToPlaylistObject(Cursor c) {
        JSObject obj = new JSObject();
        obj.put("id", c.getLong(c.getColumnIndexOrThrow("id")));
        obj.put("name", c.getString(c.getColumnIndexOrThrow("name")));
        obj.put("description", getNullableString(c, "description"));
        obj.put("cover_path", getNullableString(c, "cover_path"));
        obj.put("song_count", c.getInt(c.getColumnIndexOrThrow("actual_song_count")));
        obj.put("first_cover", getNullableString(c, "first_cover"));
        obj.put("created_at", c.getString(c.getColumnIndexOrThrow("created_at")));
        obj.put("updated_at", c.getString(c.getColumnIndexOrThrow("updated_at")));
        return obj;
    }

    private String getNullableString(Cursor c, String col) {
        int idx = c.getColumnIndex(col);
        if (idx == -1 || c.isNull(idx)) return null;
        return c.getString(idx);
    }

    private Object getNullableInt(Cursor c, String col) {
        int idx = c.getColumnIndex(col);
        if (idx == -1 || c.isNull(idx)) return null;
        return c.getInt(idx);
    }

    private int getNullableIntOrZero(Cursor c, String col) {
        int idx = c.getColumnIndex(col);
        if (idx == -1 || c.isNull(idx)) return 0;
        return c.getInt(idx);
    }

    public static final class TrackLyricsStub {
        public final long id;
        public final String title;
        public final String artist;
        public final String filePath;
        public final String contentUri;
        public final String lyricsPath;

        public TrackLyricsStub(
            long id,
            String title,
            String artist,
            String filePath,
            String contentUri,
            String lyricsPath
        ) {
            this.id = id;
            this.title = title;
            this.artist = artist;
            this.filePath = filePath;
            this.contentUri = contentUri;
            this.lyricsPath = lyricsPath;
        }
    }

    public List<String> getStringListSetting(String key) {
        List<String> list = new ArrayList<>();
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor c = db.rawQuery("SELECT value FROM settings WHERE key = ?", new String[] { key })) {
            if (c.moveToFirst()) {
                JSONArray arr = new JSONArray(c.getString(0));
                for (int i = 0; i < arr.length(); i++) {
                    String val = arr.optString(i, "");
                    if (!val.isEmpty()) list.add(val);
                }
            }
        } catch (Exception ignored) {
            // ignore parse errors
        }
        return list;
    }

    public int getIntSetting(String key, int fallback) {
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor c = db.rawQuery("SELECT value FROM settings WHERE key = ?", new String[] { key })) {
            if (c.moveToFirst()) {
                return (int) Math.round(Double.parseDouble(c.getString(0)));
            }
        } catch (Exception ignored) {
            // ignore
        }
        return fallback;
    }

    public String getStringSetting(String key, String fallback) {
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor c = db.rawQuery("SELECT value FROM settings WHERE key = ?", new String[] { key })) {
            if (c.moveToFirst()) {
                return c.getString(0);
            }
        } catch (Exception ignored) {
            // ignore
        }
        return fallback;
    }

    public void setStringListSetting(String key, List<String> values) {
        JSONArray arr = new JSONArray();
        for (String v : values) {
            arr.put(v);
        }
        JSObject obj = new JSObject();
        obj.put(key, arr.toString());
        setSettings(obj);
    }
}
