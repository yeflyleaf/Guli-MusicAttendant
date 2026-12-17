package com.guli.musicattendant.plugin;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.view.Window;
import androidx.activity.result.ActivityResult;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.guli.musicattendant.db.MusicDatabaseHelper;
import com.guli.musicattendant.display.DisplayFrameRateController;
import com.guli.musicattendant.display.DisplayFrameRateUtils;
import com.guli.musicattendant.media.CoverEnrichmentManager;
import com.guli.musicattendant.media.LyricsTagReader;
import com.guli.musicattendant.media.MediaFilterUtils;
import com.guli.musicattendant.media.MediaStoreScanner;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONException;

@SuppressLint("InlinedApi")
@CapacitorPlugin(
    name = "LocalMusic",
    permissions = {
        @Permission(strings = { Manifest.permission.READ_MEDIA_AUDIO }, alias = "audio"),
        @Permission(strings = { Manifest.permission.READ_EXTERNAL_STORAGE }, alias = "storage"),
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class LocalMusicPlugin extends Plugin {

    private final ExecutorService dbExecutor = Executors.newFixedThreadPool(2);
    private final ExecutorService scanExecutor = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "GuliMediaScan");
        t.setDaemon(true);
        t.setPriority(Thread.NORM_PRIORITY - 1);
        return t;
    });
    private final CoverEnrichmentManager coverEnrichmentManager = new CoverEnrichmentManager();
    private MusicDatabaseHelper dbHelper;
    private volatile int activeFrameRate = DisplayFrameRateUtils.DEFAULT_FRAME_RATE;

    @Override
    public void load() {
        dbHelper = MusicDatabaseHelper.getInstance(getContext());
        dbExecutor.execute(() -> {
            int savedFps = dbHelper.getIntSetting(
                "visualizationFrameRate",
                DisplayFrameRateUtils.DEFAULT_FRAME_RATE
            );
            activeFrameRate = DisplayFrameRateUtils.normalizeFrameRate(savedFps);
            applyActiveFrameRateOnUiThread();
        });
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        applyActiveFrameRateOnUiThread();
    }

    private void applyActiveFrameRateOnUiThread() {
        Activity activity = getActivity();
        if (activity == null) {
            return;
        }
        int fps = activeFrameRate;
        activity.runOnUiThread(() -> DisplayFrameRateController.applyPreferredFrameRate(activity, fps));
    }

    @Override
    protected void handleOnDestroy() {
        coverEnrichmentManager.shutdown();
        scanExecutor.shutdownNow();
        dbExecutor.shutdownNow();
        super.handleOnDestroy();
    }

    // ==================== Permissions ====================

    @PluginMethod
    public void checkStoragePermission(PluginCall call) {
        call.resolve(buildPermissionStatus());
    }

    @PluginMethod
    public void requestStoragePermission(PluginCall call) {
        JSObject current = buildPermissionStatus();
        if (current.optBoolean("granted", false)) {
            call.resolve(current);
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            requestPermissionForAliases(new String[] { "audio", "notifications" }, call, "permissionsCallback");
        } else {
            requestPermissionForAlias("storage", call, "permissionsCallback");
        }
    }

    @PermissionCallback
    private void permissionsCallback(PluginCall call) {
        call.resolve(buildPermissionStatus());
    }

    private JSObject buildPermissionStatus() {
        boolean audioGranted;
        boolean notificationsGranted = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            audioGranted = getPermissionState("audio") == PermissionState.GRANTED;
            notificationsGranted = getPermissionState("notifications") == PermissionState.GRANTED;
        } else {
            audioGranted = getPermissionState("storage") == PermissionState.GRANTED;
        }
        JSObject res = new JSObject();
        res.put("granted", audioGranted);
        res.put("audioGranted", audioGranted);
        res.put("notificationsGranted", notificationsGranted);
        res.put("apiLevel", Build.VERSION.SDK_INT);
        return res;
    }

    // ==================== Scanning & Folders ====================

    @PluginMethod
    public void getDeviceAudioFolders(PluginCall call) {
        scanExecutor.execute(() -> {
            int minDuration = PluginParamUtils.getInt(call, "minDurationSec", dbHelper.getIntSetting("minScanDuration", 30));
            JSArray folders = MediaStoreScanner.getDeviceAudioFolders(getContext(), minDuration);
            JSObject ret = new JSObject();
            ret.put("folders", folders);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void scanDeviceMusic(PluginCall call) {
        scanExecutor.execute(() -> {
            List<String> includedFolders = parseStringArray(call.getArray("includedFolders"));
            if (includedFolders == null) {
                includedFolders = dbHelper.getStringListSetting("includedFolders");
            }
            int minDuration = PluginParamUtils.getInt(call, "minDurationSec", dbHelper.getIntSetting("minScanDuration", 30));
            String mode = call.getString("mode", "full");
            boolean incremental = "incremental".equalsIgnoreCase(mode);

            JSObject result = MediaStoreScanner.scanMediaStore(
                getContext(),
                dbHelper,
                includedFolders,
                minDuration,
                incremental,
                (current, total, currentFile) -> {
                    JSObject progress = new JSObject();
                    progress.put("current", current);
                    progress.put("total", total);
                    progress.put("currentFile", currentFile);
                    notifyListeners("scanProgress", progress);
                }
            );

            if (!incremental) {
                // Also scan persisted SAF folders
                List<String> safFolders = dbHelper.getStringListSetting("musicFolders");
                for (String uriString : safFolders) {
                    if (uriString.startsWith("content://")) {
                        JSObject safResult = MediaStoreScanner.scanSafFolder(
                            getContext(),
                            dbHelper,
                            Uri.parse(uriString),
                            minDuration,
                            null
                        );
                        result.put("total", result.optInt("total", 0) + safResult.optInt("total", 0));
                        result.put("added", result.optInt("added", 0) + safResult.optInt("added", 0));
                        result.put("skipped", result.optInt("skipped", 0) + safResult.optInt("skipped", 0));
                        result.put("failed", result.optInt("failed", 0) + safResult.optInt("failed", 0));
                    }
                }

                List<String> lyricsFolders = dbHelper.getStringListSetting("lyricsFolders");
                if (!lyricsFolders.isEmpty()) {
                    MediaStoreScanner.matchLyricsInSafFolders(getContext(), dbHelper, combineSafFolders());
                }
            }

            if (dbHelper.hasTracksPendingCover()) {
                coverEnrichmentManager.enqueuePending(getContext(), dbHelper, this::emitCoversUpdated);
            }

            call.resolve(result);
        });
    }

    @PluginMethod
    public void pickFolder(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        intent.addFlags(
            Intent.FLAG_GRANT_READ_URI_PERMISSION |
            Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION |
            Intent.FLAG_GRANT_PREFIX_URI_PERMISSION
        );
        startActivityForResult(call, intent, "pickFolderResult");
    }

    @ActivityCallback
    private void pickFolderResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            JSObject canceled = new JSObject();
            canceled.put("folderUri", JSObject.NULL);
            call.resolve(canceled);
            return;
        }

        Uri treeUri = result.getData().getData();
        if (treeUri == null) {
            JSObject empty = new JSObject();
            empty.put("folderUri", JSObject.NULL);
            call.resolve(empty);
            return;
        }

        try {
            if ((result.getData().getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION) != 0) {
                getContext()
                    .getContentResolver()
                    .takePersistableUriPermission(treeUri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }
        } catch (Exception ignored) {
            // Some providers may not grant persistable flags
        }

        String uriStr = treeUri.toString();
        scanExecutor.execute(() -> {
            List<String> folders = dbHelper.getStringListSetting("musicFolders");
            if (!folders.contains(uriStr)) {
                folders.add(uriStr);
                dbHelper.setStringListSetting("musicFolders", folders);
            }
            int minDuration = dbHelper.getIntSetting("minScanDuration", 30);
            JSObject scanResult = MediaStoreScanner.scanSafFolder(
                getContext(),
                dbHelper,
                treeUri,
                minDuration,
                (current, total, currentFile) -> {
                    JSObject progress = new JSObject();
                    progress.put("current", current);
                    progress.put("total", total);
                    progress.put("currentFile", currentFile);
                    notifyListeners("scanProgress", progress);
                }
            );
            JSObject ret = new JSObject();
            ret.put("folderUri", uriStr);
            ret.put("scanResult", scanResult);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void scanFolder(PluginCall call) {
        String folderUri = call.getString("folderUri");
        if (folderUri == null || folderUri.isEmpty()) {
            call.reject("folderUri is required");
            return;
        }
        scanExecutor.execute(() -> {
            int minDuration = PluginParamUtils.getInt(call, "minDurationSec", dbHelper.getIntSetting("minScanDuration", 30));
            JSObject res = MediaStoreScanner.scanSafFolder(
                getContext(),
                dbHelper,
                Uri.parse(folderUri),
                minDuration,
                null
            );
            call.resolve(res);
        });
    }

    @PluginMethod
    public void clearCoverCache(PluginCall call) {
        dbExecutor.execute(() -> {
            coverEnrichmentManager.invalidateCacheAndCancel();
            MediaStoreScanner.clearCoverCache(getContext());
            String coverPrefix = MediaStoreScanner.getCoverCacheDir(getContext()).getAbsolutePath();
            dbHelper.resetCachedCovers(coverPrefix, 2);
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void checkTracksExist(PluginCall call) {
        scanExecutor.execute(() -> {
            JSArray tracks = call.getArray("tracks");
            JSObject statusMap = new JSObject();
            if (tracks != null) {
                java.util.Set<Long> liveIds = MediaStoreScanner.queryLiveMediaStoreIds(getContext());
                for (int i = 0; i < tracks.length(); i++) {
                    try {
                        org.json.JSONObject item = tracks.getJSONObject(i);
                        Long id = PluginParamUtils.coerceLong(item.opt("id"));
                        String filePath = PluginParamUtils.optNonNullString(item, "file_path");
                        String contentUri = PluginParamUtils.optNonNullString(item, "content_uri");
                        boolean exists = MediaStoreScanner.isTrackAccessibleFast(
                            getContext(),
                            filePath,
                            contentUri,
                            liveIds
                        );
                        if (id != null && id > 0) {
                            statusMap.put(String.valueOf(id), exists);
                        }
                    } catch (JSONException ignored) {
                        // skip
                    }
                }
            }
            JSObject ret = new JSObject();
            ret.put("existsMap", statusMap);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void getMissingTrackIds(PluginCall call) {
        scanExecutor.execute(() -> {
            List<Long> missing = MediaStoreScanner.findMissingTrackIds(getContext(), dbHelper, null);
            JSArray arr = new JSArray();
            for (Long id : missing) {
                arr.put(id);
            }
            JSObject ret = new JSObject();
            ret.put("missingIds", arr);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void startCoverEnrichment(PluginCall call) {
        dbExecutor.execute(() -> {
            boolean started = false;
            if (dbHelper.hasTracksPendingCover()) {
                started = coverEnrichmentManager.enqueuePending(
                    getContext(),
                    dbHelper,
                    this::emitCoversUpdated
                );
            }
            JSObject ret = new JSObject();
            ret.put("started", started);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void prioritizeTrackCover(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null || id <= 0) {
            JSObject ret = new JSObject();
            ret.put("coverPath", JSObject.NULL);
            call.resolve(ret);
            return;
        }
        coverEnrichmentManager.prioritizeTrackAsync(
            getContext(),
            dbHelper,
            id,
            this::emitCoversUpdated,
            coverPath -> {
                JSObject ret = new JSObject();
                ret.put("coverPath", coverPath != null ? coverPath : JSObject.NULL);
                call.resolve(ret);
            }
        );
    }

    private void emitCoversUpdated(JSArray updates) {
        if (updates == null || updates.length() == 0) {
            return;
        }
        JSObject payload = new JSObject();
        payload.put("updates", updates);
        notifyListeners("coversUpdated", payload);
    }

    // ==================== Music CRUD ====================

    @PluginMethod
    public void getAllMusic(PluginCall call) {
        dbExecutor.execute(() -> {
            String keyword = call.getString("keyword");
            Boolean isFavorite = call.getBoolean("isFavorite");
            String folder = call.getString("folder");
            String orderBy = call.getString("orderBy", "created_at");
            String order = call.getString("order", "DESC");

            JSArray tracks = dbHelper.getAllMusic(keyword, isFavorite, folder, orderBy, order);
            JSObject ret = new JSObject();
            ret.put("tracks", tracks);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void getMusicById(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        dbExecutor.execute(() -> {
            JSObject track = dbHelper.getMusicById(id);
            JSObject ret = new JSObject();
            ret.put("track", track != null ? track : JSObject.NULL);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void updateMusic(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        String title = call.getString("title");
        String artist = call.getString("artist");
        String album = call.getString("album");
        String coverPath = call.getString("coverPath");
        String lyricsPath = call.getString("lyricsPath");
        dbExecutor.execute(() -> {
            boolean ok = dbHelper.updateMusic(id, title, artist, album, coverPath, lyricsPath);
            JSObject ret = new JSObject();
            ret.put("success", ok);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void deleteMusic(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        dbExecutor.execute(() -> {
            boolean ok = dbHelper.deleteMusic(id);
            JSObject ret = new JSObject();
            ret.put("success", ok);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void deleteMusicBatch(PluginCall call) {
        List<Long> ids = PluginParamUtils.parseLongList(call.getArray("ids"));
        dbExecutor.execute(() -> {
            int deleted = dbHelper.deleteMusicBatch(ids);
            JSObject ret = new JSObject();
            ret.put("count", deleted);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void hideFromLocal(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        dbExecutor.execute(() -> {
            boolean ok = dbHelper.hideFromLocal(id);
            JSObject ret = new JSObject();
            ret.put("success", ok);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void hideFromLocalBatch(PluginCall call) {
        List<Long> ids = PluginParamUtils.parseLongList(call.getArray("ids"));
        dbExecutor.execute(() -> {
            int count = dbHelper.hideFromLocalBatch(ids);
            JSObject ret = new JSObject();
            ret.put("count", count);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void unhideAllFromLocal(PluginCall call) {
        dbExecutor.execute(() -> {
            int count = dbHelper.unhideAllFromLocal();
            JSObject ret = new JSObject();
            ret.put("count", count);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void toggleFavorite(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        dbExecutor.execute(() -> {
            Boolean isFav = dbHelper.toggleFavorite(id);
            if (isFav == null) {
                call.reject("Track not found");
                return;
            }
            JSObject ret = new JSObject();
            ret.put("isFavorite", isFav);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void setFavorite(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        Boolean isFavorite = call.getBoolean("isFavorite");
        if (id == null || isFavorite == null) {
            call.reject("id and isFavorite are required");
            return;
        }
        dbExecutor.execute(() -> {
            Boolean finalState = dbHelper.setFavorite(id, isFavorite);
            if (finalState == null) {
                call.reject("Track not found");
                return;
            }
            JSObject ret = new JSObject();
            ret.put("isFavorite", finalState);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void setFavoriteBatch(PluginCall call) {
        List<Long> ids = PluginParamUtils.parseLongList(call.getArray("ids"));
        Boolean isFavorite = call.getBoolean("isFavorite", true);
        dbExecutor.execute(() -> {
            int count = dbHelper.setFavoriteBatch(ids, Boolean.TRUE.equals(isFavorite));
            JSObject ret = new JSObject();
            ret.put("count", count);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void incrementPlayCount(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        dbExecutor.execute(() -> {
            dbHelper.incrementPlayCount(id);
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void getFavorites(PluginCall call) {
        dbExecutor.execute(() -> {
            JSObject ret = new JSObject();
            ret.put("tracks", dbHelper.getFavorites());
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void getRecentlyPlayed(PluginCall call) {
        int limit = PluginParamUtils.getInt(call, "limit", 200);
        dbExecutor.execute(() -> {
            JSObject ret = new JSObject();
            ret.put("tracks", dbHelper.getRecentlyPlayed(limit));
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void removeRecentlyPlayed(PluginCall call) {
        List<Long> ids = PluginParamUtils.parseLongList(call.getArray("ids"));
        dbExecutor.execute(() -> {
            dbHelper.removeRecentlyPlayed(ids);
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void clearRecentlyPlayed(PluginCall call) {
        dbExecutor.execute(() -> {
            dbHelper.clearRecentlyPlayed();
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
        });
    }

    // ==================== Playlist CRUD ====================

    @PluginMethod
    public void getAllPlaylists(PluginCall call) {
        dbExecutor.execute(() -> {
            JSObject ret = new JSObject();
            ret.put("playlists", dbHelper.getAllPlaylists());
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void getPlaylistById(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        dbExecutor.execute(() -> {
            JSObject playlist = dbHelper.getPlaylistById(id);
            JSObject ret = new JSObject();
            ret.put("playlist", playlist != null ? playlist : JSObject.NULL);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void createPlaylist(PluginCall call) {
        String name = call.getString("name");
        if (name == null || name.trim().isEmpty()) {
            call.reject("Playlist name is required");
            return;
        }
        String description = call.getString("description");
        String coverPath = call.getString("coverPath");
        dbExecutor.execute(() -> {
            long id = dbHelper.createPlaylist(name.trim(), description, coverPath);
            JSObject ret = new JSObject();
            ret.put("id", id);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void updatePlaylist(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        String name = call.getString("name");
        String description = call.getString("description");
        String coverPath = call.getString("coverPath");
        dbExecutor.execute(() -> {
            boolean ok = dbHelper.updatePlaylist(id, name, description, coverPath);
            JSObject ret = new JSObject();
            ret.put("success", ok);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void deletePlaylist(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        dbExecutor.execute(() -> {
            boolean ok = dbHelper.deletePlaylist(id);
            JSObject ret = new JSObject();
            ret.put("success", ok);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void getPlaylistMusic(PluginCall call) {
        Long playlistId = PluginParamUtils.getLong(call, "playlistId");
        if (playlistId == null) {
            call.reject("playlistId is required");
            return;
        }
        dbExecutor.execute(() -> {
            JSObject ret = new JSObject();
            ret.put("tracks", dbHelper.getPlaylistMusic(playlistId));
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void addMusicToPlaylist(PluginCall call) {
        Long playlistId = PluginParamUtils.getLong(call, "playlistId");
        Long musicId = PluginParamUtils.getLong(call, "musicId");
        if (playlistId == null || musicId == null) {
            call.reject("playlistId and musicId are required");
            return;
        }
        dbExecutor.execute(() -> {
            boolean ok = dbHelper.addMusicToPlaylist(playlistId, musicId);
            JSObject ret = new JSObject();
            ret.put("success", ok);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void addMusicBatchToPlaylist(PluginCall call) {
        Long playlistId = PluginParamUtils.getLong(call, "playlistId");
        if (playlistId == null) {
            call.reject("playlistId is required");
            return;
        }
        List<Long> musicIds = PluginParamUtils.parseLongList(call.getArray("musicIds"));
        dbExecutor.execute(() -> {
            int count = dbHelper.addMusicBatchToPlaylist(playlistId, musicIds);
            JSObject ret = new JSObject();
            ret.put("count", count);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void removeMusicFromPlaylist(PluginCall call) {
        Long playlistId = PluginParamUtils.getLong(call, "playlistId");
        Long musicId = PluginParamUtils.getLong(call, "musicId");
        if (playlistId == null || musicId == null) {
            call.reject("playlistId and musicId are required");
            return;
        }
        dbExecutor.execute(() -> {
            boolean ok = dbHelper.removeMusicFromPlaylist(playlistId, musicId);
            JSObject ret = new JSObject();
            ret.put("success", ok);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void removeMusicBatchFromPlaylist(PluginCall call) {
        Long playlistId = PluginParamUtils.getLong(call, "playlistId");
        if (playlistId == null) {
            call.reject("playlistId is required");
            return;
        }
        List<Long> musicIds = PluginParamUtils.parseLongList(call.getArray("musicIds"));
        dbExecutor.execute(() -> {
            int count = dbHelper.removeMusicBatchFromPlaylist(playlistId, musicIds);
            JSObject ret = new JSObject();
            ret.put("count", count);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void getPlaylistMatchCounts(PluginCall call) {
        List<Long> musicIds = PluginParamUtils.parseLongList(call.getArray("musicIds"));
        dbExecutor.execute(() -> {
            JSObject ret = new JSObject();
            ret.put("counts", dbHelper.getPlaylistMatchCounts(musicIds));
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void clearPlaylist(PluginCall call) {
        Long playlistId = PluginParamUtils.getLong(call, "playlistId");
        if (playlistId == null) {
            call.reject("playlistId is required");
            return;
        }
        dbExecutor.execute(() -> {
            int count = dbHelper.clearPlaylist(playlistId);
            JSObject ret = new JSObject();
            ret.put("count", count);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void updatePlaylistOrder(PluginCall call) {
        Long playlistId = PluginParamUtils.getLong(call, "playlistId");
        if (playlistId == null) {
            call.reject("playlistId is required");
            return;
        }
        List<Long> musicIds = PluginParamUtils.parseLongList(call.getArray("musicIds"));
        dbExecutor.execute(() -> {
            dbHelper.updatePlaylistOrder(playlistId, musicIds);
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void hasMusicInPlaylist(PluginCall call) {
        Long playlistId = PluginParamUtils.getLong(call, "playlistId");
        Long musicId = PluginParamUtils.getLong(call, "musicId");
        if (playlistId == null || musicId == null) {
            call.reject("playlistId and musicId are required");
            return;
        }
        dbExecutor.execute(() -> {
            boolean exists = dbHelper.isMusicInPlaylist(playlistId, musicId);
            JSObject ret = new JSObject();
            ret.put("exists", exists);
            call.resolve(ret);
        });
    }

    // ==================== Lyrics ====================

    @PluginMethod
    public void getLyricsForTrack(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        dbExecutor.execute(() -> {
            JSObject track = dbHelper.getMusicById(id);
            if (track == null) {
                call.resolve(buildLyricsResult(null, "none", null, 0));
                return;
            }

            String lyricsPath = track.getString("lyrics_path");
            String filePath = track.getString("file_path");
            String contentUri = track.getString("content_uri");
            String format = track.getString("format");
            String title = track.getString("title");
            String artist = track.getString("artist");
            int offsetMs = track.optInt("lyrics_offset_ms", 0);

            String lyrics = readLyricsFromPathOrUri(lyricsPath);
            String resolvedPath = null;
            String source = "none";
            if (lyrics != null) {
                resolvedPath = lyricsPath;
                source = isInternalLyricsPath(lyricsPath) ? "imported" : "file";
            }

            if (lyrics == null && filePath != null && !filePath.startsWith("content://")) {
                String siblingPath = MediaStoreScanner.findSiblingLrcPath(filePath, title, artist);
                if (siblingPath != null) {
                    lyrics = LyricsTagReader.readLyricsFromFile(new File(siblingPath));
                    if (lyrics != null) {
                        dbHelper.updateLyricsPath(id, siblingPath);
                        resolvedPath = siblingPath;
                        source = "file";
                    }
                }
            }

            if (lyrics == null) {
                List<String> safFolders = combineSafFolders();
                if (!safFolders.isEmpty()) {
                    String safUri = MediaStoreScanner.findLyricsUriInSafFolders(
                        getContext(),
                        safFolders,
                        filePath,
                        title,
                        artist
                    );
                    if (safUri != null) {
                        lyrics = LyricsTagReader.readLyricsFromUri(
                            getContext().getContentResolver(),
                            Uri.parse(safUri)
                        );
                        if (lyrics != null) {
                            dbHelper.updateLyricsPath(id, safUri);
                            resolvedPath = safUri;
                            source = "file";
                        }
                    }
                }
            }

            if (lyrics == null) {
                String ext = format != null ? format : MediaFilterUtils.extractExtension(filePath);
                if (contentUri != null && contentUri.startsWith("content://")) {
                    lyrics = LyricsTagReader.extractEmbeddedLyricsFromUri(
                        getContext().getContentResolver(),
                        Uri.parse(contentUri),
                        ext
                    );
                }
                if (lyrics == null && filePath != null && !filePath.startsWith("content://")) {
                    lyrics = LyricsTagReader.extractEmbeddedLyricsFromFile(new File(filePath), ext);
                }
                if (lyrics != null) {
                    source = "embedded";
                    resolvedPath = null;
                }
            }

            call.resolve(buildLyricsResult(lyrics, source, resolvedPath, offsetMs));
        });
    }

    @PluginMethod
    public void importLyricsForTrack(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        startActivityForResult(call, intent, "importLyricsResult");
    }

    @ActivityCallback
    private void importLyricsResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Long trackId = PluginParamUtils.getLong(call, "id");
        if (
            trackId == null ||
            result.getResultCode() != Activity.RESULT_OK ||
            result.getData() == null ||
            result.getData().getData() == null
        ) {
            call.resolve(buildLyricsResult(null, "none", null, 0));
            return;
        }

        Uri lrcUri = result.getData().getData();
        dbExecutor.execute(() -> {
            String content = LyricsTagReader.readLyricsFromUri(getContext().getContentResolver(), lrcUri);
            if (content == null || content.trim().isEmpty()) {
                call.resolve(buildLyricsResult(null, "none", null, 0));
                return;
            }
            saveImportedLyricsInternal(call, trackId, content);
        });
    }

    @PluginMethod
    public void saveLyricsForTrack(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        String content = call.getString("lyrics");
        if (id == null || content == null || content.trim().isEmpty()) {
            call.reject("id and non-empty lyrics are required");
            return;
        }
        dbExecutor.execute(() -> saveImportedLyricsInternal(call, id, content));
    }

    @PluginMethod
    public void clearLyricsForTrack(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        dbExecutor.execute(() -> {
            JSObject track = dbHelper.getMusicById(id);
            if (track != null) {
                String lyricsPath = track.getString("lyrics_path");
                if (isInternalLyricsPath(lyricsPath)) {
                    File f = new File(lyricsPath);
                    if (f.exists()) {
                        //noinspection ResultOfMethodCallIgnored
                        f.delete();
                    }
                }
            }
            cleanupTrackLyricsFiles(getLyricsDir(), id);
            dbHelper.clearLyricsPath(id);
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void setLyricsOffset(PluginCall call) {
        Long id = PluginParamUtils.getLong(call, "id");
        if (id == null) {
            call.reject("id is required");
            return;
        }
        int offsetMs = PluginParamUtils.getInt(call, "offsetMs", 0);
        dbExecutor.execute(() -> {
            int clamped = dbHelper.updateLyricsOffset(id, offsetMs);
            JSObject ret = new JSObject();
            ret.put("offsetMs", clamped);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void pickLyricsFolder(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        intent.addFlags(
            Intent.FLAG_GRANT_READ_URI_PERMISSION |
            Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION |
            Intent.FLAG_GRANT_PREFIX_URI_PERMISSION
        );
        startActivityForResult(call, intent, "pickLyricsFolderResult");
    }

    @ActivityCallback
    private void pickLyricsFolderResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            JSObject canceled = new JSObject();
            canceled.put("folderUri", JSObject.NULL);
            call.resolve(canceled);
            return;
        }

        Uri treeUri = result.getData().getData();
        if (treeUri == null) {
            JSObject empty = new JSObject();
            empty.put("folderUri", JSObject.NULL);
            call.resolve(empty);
            return;
        }

        try {
            if ((result.getData().getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION) != 0) {
                getContext()
                    .getContentResolver()
                    .takePersistableUriPermission(treeUri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }
        } catch (Exception ignored) {
            // Some providers may not grant persistable flags
        }

        String uriStr = treeUri.toString();
        scanExecutor.execute(() -> {
            List<String> folders = dbHelper.getStringListSetting("lyricsFolders");
            if (!folders.contains(uriStr)) {
                folders.add(uriStr);
                dbHelper.setStringListSetting("lyricsFolders", folders);
            }
            JSObject matchResult = MediaStoreScanner.matchLyricsInSafFolders(
                getContext(),
                dbHelper,
                combineSafFolders()
            );
            JSObject ret = new JSObject();
            ret.put("folderUri", uriStr);
            ret.put("matched", matchResult.optInt("matched", 0));
            ret.put("totalLyricsFiles", matchResult.optInt("totalLyricsFiles", 0));
            ret.put("scannedTracks", matchResult.optInt("scannedTracks", 0));
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void matchLocalLyrics(PluginCall call) {
        scanExecutor.execute(() -> {
            JSObject res = MediaStoreScanner.matchLyricsInSafFolders(
                getContext(),
                dbHelper,
                combineSafFolders()
            );
            call.resolve(res);
        });
    }

    private void saveImportedLyricsInternal(PluginCall call, long trackId, String content) {
        File lyricsDir = getLyricsDir();
        if (!lyricsDir.exists() && !lyricsDir.mkdirs()) {
            call.reject("Failed to create lyrics directory");
            return;
        }
        cleanupTrackLyricsFiles(lyricsDir, trackId);
        File outFile = new File(lyricsDir, "track_" + trackId + "_" + System.currentTimeMillis() + ".lrc");
        try (FileOutputStream fos = new FileOutputStream(outFile)) {
            fos.write(content.getBytes(StandardCharsets.UTF_8));
            dbHelper.updateLyricsPath(trackId, outFile.getAbsolutePath());
            JSObject track = dbHelper.getMusicById(trackId);
            int offsetMs = track != null ? track.optInt("lyrics_offset_ms", 0) : 0;
            call.resolve(buildLyricsResult(content, "imported", outFile.getAbsolutePath(), offsetMs));
        } catch (Exception e) {
            call.reject("Failed to save lyrics: " + e.getMessage());
        }
    }

    private File getLyricsDir() {
        return new File(getContext().getFilesDir(), "lyrics");
    }

    private boolean isInternalLyricsPath(String path) {
        if (path == null || path.isEmpty()) return false;
        return path.startsWith(getLyricsDir().getAbsolutePath());
    }

    private void cleanupTrackLyricsFiles(File lyricsDir, long trackId) {
        if (!lyricsDir.exists() || !lyricsDir.isDirectory()) return;
        String exactLegacy = "track_" + trackId + ".lrc";
        String prefix = "track_" + trackId + "_";
        File[] files = lyricsDir.listFiles();
        if (files == null) return;
        for (File f : files) {
            String name = f.getName();
            if (exactLegacy.equals(name) || name.startsWith(prefix)) {
                //noinspection ResultOfMethodCallIgnored
                f.delete();
            }
        }
    }

    private List<String> combineSafFolders() {
        List<String> combined = new ArrayList<>(dbHelper.getStringListSetting("lyricsFolders"));
        for (String musicUri : dbHelper.getStringListSetting("musicFolders")) {
            if (!combined.contains(musicUri)) {
                combined.add(musicUri);
            }
        }
        return combined;
    }

    private JSObject buildLyricsResult(String lyrics, String source, String lyricsPath, int offsetMs) {
        JSObject ret = new JSObject();
        ret.put("lyrics", lyrics != null ? lyrics : JSObject.NULL);
        ret.put("source", source != null ? source : "none");
        ret.put("lyricsPath", lyricsPath != null ? lyricsPath : JSObject.NULL);
        ret.put("offsetMs", offsetMs);
        return ret;
    }

    private String readLyricsFromPathOrUri(String pathOrUri) {
        if (pathOrUri == null || pathOrUri.trim().isEmpty()) {
            return null;
        }
        if (pathOrUri.startsWith("content://")) {
            return LyricsTagReader.readLyricsFromUri(getContext().getContentResolver(), Uri.parse(pathOrUri));
        }
        return LyricsTagReader.readLyricsFromFile(new File(pathOrUri));
    }

    // ==================== Settings ====================

    @PluginMethod
    public void getAllSettings(PluginCall call) {
        dbExecutor.execute(() -> call.resolve(dbHelper.getAllSettings()));
    }

    @PluginMethod
    public void setSettings(PluginCall call) {
        JSObject settings = call.getObject("settings");
        dbExecutor.execute(() -> {
            dbHelper.setSettings(settings);
            if (settings != null && settings.has("visualizationFrameRate")) {
                int savedFps = dbHelper.getIntSetting(
                    "visualizationFrameRate",
                    DisplayFrameRateUtils.DEFAULT_FRAME_RATE
                );
                activeFrameRate = DisplayFrameRateUtils.normalizeFrameRate(savedFps);
            }
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void resetSettings(PluginCall call) {
        dbExecutor.execute(() -> {
            dbHelper.resetSettings();
            activeFrameRate = DisplayFrameRateUtils.DEFAULT_FRAME_RATE;
            applyActiveFrameRateOnUiThread();
            call.resolve(dbHelper.getAllSettings());
        });
    }

    @PluginMethod
    public void setPreferredFrameRate(PluginCall call) {
        int requested = PluginParamUtils.getInt(call, "fps", activeFrameRate);
        int normalized = DisplayFrameRateUtils.normalizeFrameRate(requested);
        activeFrameRate = normalized;
        Activity activity = getActivity();
        if (activity == null) {
            call.resolve(DisplayFrameRateController.emptyInfoObject(normalized));
            return;
        }
        activity.runOnUiThread(() -> {
            JSObject info = DisplayFrameRateController.applyPreferredFrameRate(activity, normalized);
            call.resolve(info);
        });
    }

    @PluginMethod
    public void getDisplayFrameRateInfo(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            call.resolve(DisplayFrameRateController.emptyInfoObject(null));
            return;
        }
        activity.runOnUiThread(() -> {
            JSObject info = DisplayFrameRateController.getDisplayFrameRateInfo(activity);
            call.resolve(info);
        });
    }

    @PluginMethod
    public void setSystemBarsAppearance(PluginCall call) {
        boolean light = Boolean.TRUE.equals(call.getBoolean("light", false));
        Activity activity = getActivity();
        if (activity == null) {
            call.resolve();
            return;
        }
        activity.runOnUiThread(() -> {
            Window window = activity.getWindow();
            if (window != null) {
                WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(
                    window,
                    window.getDecorView()
                );
                if (controller != null) {
                    controller.setAppearanceLightStatusBars(light);
                    controller.setAppearanceLightNavigationBars(light);
                }
            }
            call.resolve();
        });
    }

    // ==================== Helpers ====================

    private List<String> parseStringArray(JSArray array) {
        if (array == null) return null;
        List<String> list = new ArrayList<>();
        for (int i = 0; i < array.length(); i++) {
            String val = array.optString(i, "");
            if (!val.isEmpty()) list.add(val);
        }
        return list;
    }
}
