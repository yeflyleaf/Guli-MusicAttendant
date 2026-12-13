package com.guli.musicattendant.media;

import android.content.ContentResolver;
import android.net.Uri;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.PushbackInputStream;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.Charset;
import java.nio.charset.CharsetDecoder;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Reads external LRC files (with UTF-8 / UTF-16 / GB18030 detection)
 * and extracts embedded lyrics tags from MP3 (ID3v2.2/2.3/2.4 USLT/SYLT/TXXX),
 * FLAC (streaming VORBIS_COMMENT), OGG Vorbis / Opus, and M4A/MP4 (streaming moov/ilst).
 */
public final class LyricsTagReader {

    private static final int MAX_ID3_TAG_BYTES = 16 * 1024 * 1024;
    private static final int MAX_METADATA_BLOCK_BYTES = 8 * 1024 * 1024;
    private static final int MAX_LYRICS_FILE_BYTES = 512 * 1024;

    private LyricsTagReader() {}

    public static String decodeLyricsBytes(byte[] data) {
        if (data == null || data.length == 0) {
            return "";
        }

        // UTF-8 BOM
        if (
            data.length >= 3 &&
            (data[0] & 0xFF) == 0xEF &&
            (data[1] & 0xFF) == 0xBB &&
            (data[2] & 0xFF) == 0xBF
        ) {
            return new String(data, 3, data.length - 3, StandardCharsets.UTF_8).trim();
        }

        // UTF-16LE BOM
        if (data.length >= 2 && (data[0] & 0xFF) == 0xFF && (data[1] & 0xFF) == 0xFE) {
            return new String(data, 2, data.length - 2, StandardCharsets.UTF_16LE).trim();
        }

        // UTF-16BE BOM
        if (data.length >= 2 && (data[0] & 0xFF) == 0xFE && (data[1] & 0xFF) == 0xFF) {
            return new String(data, 2, data.length - 2, StandardCharsets.UTF_16BE).trim();
        }

        // Strict UTF-8 check before falling back to GB18030 for legacy Chinese .lrc files
        try {
            CharsetDecoder decoder = StandardCharsets.UTF_8.newDecoder()
                .onMalformedInput(CodingErrorAction.REPORT)
                .onUnmappableCharacter(CodingErrorAction.REPORT);
            return decoder.decode(ByteBuffer.wrap(data)).toString().trim();
        } catch (CharacterCodingException e) {
            try {
                return new String(data, Charset.forName("GB18030")).trim();
            } catch (Exception ignored) {
                return new String(data, StandardCharsets.UTF_8).trim();
            }
        }
    }

    public static String readLyricsFromFile(File file) {
        if (file == null || !file.exists() || !file.isFile()) {
            return null;
        }
        try (InputStream is = new FileInputStream(file)) {
            byte[] bytes = readBoundedBytes(is, MAX_LYRICS_FILE_BYTES);
            String text = decodeLyricsBytes(bytes);
            return text.isEmpty() ? null : text;
        } catch (IOException e) {
            return null;
        }
    }

    public static String readLyricsFromUri(ContentResolver resolver, Uri uri) {
        if (resolver == null || uri == null) {
            return null;
        }
        try (InputStream is = resolver.openInputStream(uri)) {
            if (is == null) {
                return null;
            }
            byte[] bytes = readBoundedBytes(is, MAX_LYRICS_FILE_BYTES);
            String text = decodeLyricsBytes(bytes);
            return text.isEmpty() ? null : text;
        } catch (Exception e) {
            return null;
        }
    }

    public static String extractEmbeddedLyricsFromFile(File file, String extension) {
        if (file == null || !file.exists() || !file.isFile()) {
            return null;
        }
        try (InputStream is = new FileInputStream(file)) {
            return extractEmbeddedLyricsFromStream(is, extension);
        } catch (IOException e) {
            return null;
        }
    }

    public static String extractEmbeddedLyricsFromUri(ContentResolver resolver, Uri uri, String extension) {
        if (resolver == null || uri == null) {
            return null;
        }
        try (InputStream is = resolver.openInputStream(uri)) {
            if (is == null) {
                return null;
            }
            return extractEmbeddedLyricsFromStream(is, extension);
        } catch (Exception e) {
            return null;
        }
    }

    public static String extractEmbeddedLyricsFromStream(InputStream rawStream, String extension) {
        if (rawStream == null) {
            return null;
        }
        try {
            PushbackInputStream pis = new PushbackInputStream(new BufferedInputStream(rawStream, 16384), 16);
            byte[] header = new byte[12];
            int n = readUpTo(pis, header, 12);
            if (n < 4) {
                return null;
            }
            pis.unread(header, 0, n);

            String ext = extension == null ? "" : extension.toLowerCase(Locale.ROOT);
            if (n >= 10 && header[0] == 'I' && header[1] == 'D' && header[2] == '3') {
                return extractId3v2FromStream(pis);
            }
            if (header[0] == 'f' && header[1] == 'L' && header[2] == 'a' && header[3] == 'C') {
                return extractFlacVorbisLyricsFromStream(pis);
            }
            if (header[0] == 'O' && header[1] == 'g' && header[2] == 'g' && header[3] == 'S') {
                return extractOggLyricsFromStream(pis);
            }
            if (
                (n >= 12 && header[4] == 'f' && header[5] == 't' && header[6] == 'y' && header[7] == 'p') ||
                "m4a".equals(ext) ||
                "mp4".equals(ext) ||
                "aac".equals(ext)
            ) {
                return extractMp4LyricsFromStream(pis);
            }
            if ("flac".equals(ext)) {
                return extractFlacVorbisLyricsFromStream(pis);
            }
            if ("ogg".equals(ext) || "opus".equals(ext)) {
                return extractOggLyricsFromStream(pis);
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    public static String extractEmbeddedLyrics(byte[] data, String extension) {
        if (data == null || data.length < 12) {
            return null;
        }
        String ext = extension == null ? "" : extension.toLowerCase(Locale.ROOT);

        if ("mp3".equals(ext) || (data[0] == 'I' && data[1] == 'D' && data[2] == '3')) {
            String id3Lyrics = extractId3v2Lyrics(data);
            if (id3Lyrics != null && !id3Lyrics.isEmpty()) {
                return id3Lyrics;
            }
        }

        if ("flac".equals(ext) || (data[0] == 'f' && data[1] == 'L' && data[2] == 'a' && data[3] == 'C')) {
            String flacLyrics = extractFlacVorbisLyrics(data);
            if (flacLyrics != null && !flacLyrics.isEmpty()) {
                return flacLyrics;
            }
        }

        if (
            "ogg".equals(ext) ||
            "opus".equals(ext) ||
            (data[0] == 'O' && data[1] == 'g' && data[2] == 'g' && data[3] == 'S')
        ) {
            try {
                String oggLyrics = extractOggLyricsFromStream(new java.io.ByteArrayInputStream(data));
                if (oggLyrics != null && !oggLyrics.isEmpty()) {
                    return oggLyrics;
                }
            } catch (Exception ignored) {
                // fall through
            }
        }

        if ("m4a".equals(ext) || "mp4".equals(ext) || "aac".equals(ext) || hasFtypBox(data)) {
            String mp4Lyrics = extractMp4Lyrics(data);
            if (mp4Lyrics != null && !mp4Lyrics.isEmpty()) {
                return mp4Lyrics;
            }
        }

        return null;
    }

    // ==================== Streaming Readers ====================

    private static String extractId3v2FromStream(InputStream is) throws IOException {
        byte[] header = new byte[10];
        if (!readFully(is, header, 0, 10)) {
            return null;
        }
        if (header[0] != 'I' || header[1] != 'D' || header[2] != '3') {
            return null;
        }
        int tagSize = readSyncSafeInt(header, 6);
        if (tagSize <= 0 || tagSize > MAX_ID3_TAG_BYTES) {
            return null;
        }
        byte[] body = readExactOrAvailable(is, tagSize);
        byte[] full = new byte[10 + body.length];
        System.arraycopy(header, 0, full, 0, 10);
        System.arraycopy(body, 0, full, 10, body.length);
        return extractId3v2Lyrics(full);
    }

    private static String extractFlacVorbisLyricsFromStream(InputStream is) throws IOException {
        byte[] magic = new byte[4];
        if (!readFully(is, magic, 0, 4)) {
            return null;
        }
        if (magic[0] != 'f' || magic[1] != 'L' || magic[2] != 'a' || magic[3] != 'C') {
            return null;
        }

        byte[] blockHeader = new byte[4];
        boolean isLast = false;
        while (!isLast && readFully(is, blockHeader, 0, 4)) {
            int headerByte = blockHeader[0] & 0xFF;
            isLast = (headerByte & 0x80) != 0;
            int blockType = headerByte & 0x7F;
            int blockLength =
                ((blockHeader[1] & 0xFF) << 16) |
                ((blockHeader[2] & 0xFF) << 8) |
                (blockHeader[3] & 0xFF);

            if (blockLength < 0) {
                break;
            }
            if (blockType == 4 && blockLength <= MAX_METADATA_BLOCK_BYTES) {
                byte[] commentBlock = new byte[blockLength];
                if (!readFully(is, commentBlock, 0, blockLength)) {
                    break;
                }
                String lyrics = parseVorbisCommentBlock(commentBlock, 0, commentBlock.length);
                if (lyrics != null && !lyrics.isEmpty()) {
                    return lyrics;
                }
            } else {
                if (!skipFully(is, blockLength)) {
                    break;
                }
            }
        }
        return null;
    }

    private static String extractOggLyricsFromStream(InputStream is) throws IOException {
        byte[] pageHeader = new byte[27];
        ByteArrayOutputStream packetBuf = new ByteArrayOutputStream();
        int packetCount = 0;
        int pagesRead = 0;

        while (pagesRead < 64 && readFully(is, pageHeader, 0, 27)) {
            pagesRead++;
            if (
                pageHeader[0] != 'O' ||
                pageHeader[1] != 'g' ||
                pageHeader[2] != 'g' ||
                pageHeader[3] != 'S'
            ) {
                break;
            }
            int headerType = pageHeader[5] & 0xFF;
            boolean continued = (headerType & 0x01) != 0;
            if (!continued && packetBuf.size() > 0) {
                packetBuf.reset();
            }

            int pageSegments = pageHeader[26] & 0xFF;
            byte[] lacingTable = new byte[pageSegments];
            if (!readFully(is, lacingTable, 0, pageSegments)) {
                break;
            }

            for (int i = 0; i < pageSegments; i++) {
                int segLen = lacingTable[i] & 0xFF;
                if (segLen > 0) {
                    if (packetCount == 1 && packetBuf.size() + segLen <= MAX_METADATA_BLOCK_BYTES) {
                        byte[] segData = new byte[segLen];
                        if (!readFully(is, segData, 0, segLen)) {
                            return null;
                        }
                        packetBuf.write(segData);
                    } else {
                        if (!skipFully(is, segLen)) {
                            return null;
                        }
                    }
                }
                if (segLen < 255) {
                    if (packetCount == 1) {
                        byte[] commentPacket = packetBuf.toByteArray();
                        return parseOggCommentPacket(commentPacket);
                    }
                    packetCount++;
                    packetBuf.reset();
                }
            }
        }
        return null;
    }

    private static String parseOggCommentPacket(byte[] packet) {
        if (packet == null || packet.length < 16) {
            return null;
        }
        // Vorbis comment header: 0x03 + "vorbis"
        if (
            packet[0] == 0x03 &&
            packet[1] == 'v' &&
            packet[2] == 'o' &&
            packet[3] == 'r' &&
            packet[4] == 'b' &&
            packet[5] == 'i' &&
            packet[6] == 's'
        ) {
            return parseVorbisCommentBlock(packet, 7, packet.length - 7);
        }
        // OpusTags comment header: "OpusTags"
        if (
            packet[0] == 'O' &&
            packet[1] == 'p' &&
            packet[2] == 'u' &&
            packet[3] == 's' &&
            packet[4] == 'T' &&
            packet[5] == 'a' &&
            packet[6] == 'g' &&
            packet[7] == 's'
        ) {
            return parseVorbisCommentBlock(packet, 8, packet.length - 8);
        }
        return null;
    }

    private static String extractMp4LyricsFromStream(InputStream is) throws IOException {
        byte[] boxHeader = new byte[8];
        while (readFully(is, boxHeader, 0, 8)) {
            long size32 = readBigEndianInt(boxHeader, 0) & 0xFFFFFFFFL;
            String type = new String(boxHeader, 4, 4, StandardCharsets.ISO_8859_1);
            long payloadSize;

            if (size32 == 1L) {
                byte[] extBuf = new byte[8];
                if (!readFully(is, extBuf, 0, 8)) {
                    break;
                }
                long size64 = readBigEndianLong(extBuf, 0);
                if (size64 < 16L) {
                    break;
                }
                payloadSize = size64 - 16L;
            } else if (size32 == 0L) {
                if ("moov".equals(type)) {
                    byte[] moovData = readBoundedBytes(is, MAX_METADATA_BLOCK_BYTES);
                    return extractMp4LyricsFromMoovPayload(moovData, 0, moovData.length);
                }
                break;
            } else if (size32 < 8L) {
                break;
            } else {
                payloadSize = size32 - 8L;
            }

            if ("moov".equals(type)) {
                if (payloadSize <= 0 || payloadSize > MAX_METADATA_BLOCK_BYTES) {
                    break;
                }
                byte[] moovData = readExactOrAvailable(is, (int) payloadSize);
                return extractMp4LyricsFromMoovPayload(moovData, 0, moovData.length);
            } else {
                if (!skipFully(is, payloadSize)) {
                    break;
                }
            }
        }
        return null;
    }

    // ==================== ID3v2 (v2.2 / v2.3 / v2.4) ====================

    private static String extractId3v2Lyrics(byte[] data) {
        if (data.length < 10 || data[0] != 'I' || data[1] != 'D' || data[2] != '3') {
            return null;
        }
        int majorVersion = data[3] & 0xFF;
        if (majorVersion < 2 || majorVersion > 4) {
            return null;
        }
        int flags = data[5] & 0xFF;
        int tagSize = readSyncSafeInt(data, 6);
        int rawEnd = Math.min(data.length, 10 + tagSize);

        byte[] tagBytes;
        int pos;
        int limit;
        if (majorVersion <= 3 && (flags & 0x80) != 0) {
            tagBytes = removeUnsynchronization(data, 10, rawEnd - 10);
            pos = 0;
            limit = tagBytes.length;
        } else {
            tagBytes = data;
            pos = 10;
            limit = rawEnd;
        }

        if (majorVersion == 2) {
            return parseId3v22Frames(tagBytes, pos, limit);
        }

        if ((flags & 0x40) != 0 && pos + 4 <= limit) {
            int extSize = majorVersion == 4 ? readSyncSafeInt(tagBytes, pos) : readBigEndianInt(tagBytes, pos);
            pos += (majorVersion == 4 ? extSize : extSize + 4);
        }

        String bestSylt = null;
        String bestUslt = null;
        String bestTxxx = null;

        while (pos + 10 <= limit) {
            if (tagBytes[pos] == 0) {
                break;
            }
            String frameId = new String(tagBytes, pos, 4, StandardCharsets.ISO_8859_1);
            int frameSize = majorVersion == 4
                ? readSyncSafeInt(tagBytes, pos + 4)
                : readBigEndianInt(tagBytes, pos + 4);
            int frameFlag1 = tagBytes[pos + 9] & 0xFF;
            pos += 10;

            if (frameSize <= 0 || pos + frameSize > limit) {
                break;
            }

            boolean isInterested =
                "SYLT".equals(frameId) || "USLT".equals(frameId) || "TXXX".equals(frameId);
            if (isInterested) {
                boolean compressedOrEncrypted = majorVersion == 4
                    ? ((frameFlag1 & 0x0C) != 0)
                    : ((frameFlag1 & 0xC0) != 0);
                if (!compressedOrEncrypted) {
                    int payloadOffset = pos;
                    int payloadLen = frameSize;
                    byte[] payloadSrc = tagBytes;

                    if (majorVersion == 4) {
                        boolean hasDataLen = (frameFlag1 & 0x01) != 0;
                        boolean frameUnsync = ((flags & 0x80) != 0) || ((frameFlag1 & 0x02) != 0);
                        if (frameUnsync) {
                            payloadSrc = removeUnsynchronization(tagBytes, pos, frameSize);
                            payloadOffset = 0;
                            payloadLen = payloadSrc.length;
                        }
                        if (hasDataLen && payloadLen > 4) {
                            payloadOffset += 4;
                            payloadLen -= 4;
                        }
                    }

                    if ("SYLT".equals(frameId) && bestSylt == null) {
                        String sylt = parseSyltPayload(payloadSrc, payloadOffset, payloadLen);
                        if (sylt != null && !sylt.isEmpty()) {
                            bestSylt = sylt;
                        }
                    } else if ("USLT".equals(frameId) && bestUslt == null && payloadLen > 4) {
                        String uslt = parseUsltPayload(payloadSrc, payloadOffset, payloadLen);
                        if (uslt != null && !uslt.isEmpty()) {
                            bestUslt = uslt;
                        }
                    } else if ("TXXX".equals(frameId) && bestTxxx == null && payloadLen > 2) {
                        String txxx = parseTxxxLyricsPayload(payloadSrc, payloadOffset, payloadLen);
                        if (txxx != null && !txxx.isEmpty()) {
                            bestTxxx = txxx;
                        }
                    }
                }
            }
            pos += frameSize;
        }

        if (bestSylt != null) return bestSylt;
        if (bestUslt != null) return bestUslt;
        return bestTxxx;
    }

    private static String parseId3v22Frames(byte[] data, int start, int limit) {
        int pos = start;
        while (pos + 6 <= limit) {
            if (data[pos] == 0) {
                break;
            }
            String frameId = new String(data, pos, 3, StandardCharsets.ISO_8859_1);
            int frameSize =
                ((data[pos + 3] & 0xFF) << 16) |
                ((data[pos + 4] & 0xFF) << 8) |
                (data[pos + 5] & 0xFF);
            pos += 6;
            if (frameSize <= 0 || pos + frameSize > limit) {
                break;
            }
            if ("ULT".equals(frameId) && frameSize > 4) {
                String lyrics = parseUsltPayload(data, pos, frameSize);
                if (lyrics != null && !lyrics.isEmpty()) {
                    return lyrics;
                }
            }
            pos += frameSize;
        }
        return null;
    }

    private static byte[] removeUnsynchronization(byte[] src, int offset, int length) {
        ByteArrayOutputStream out = new ByteArrayOutputStream(length);
        int end = offset + length;
        for (int i = offset; i < end; i++) {
            out.write(src[i]);
            if ((src[i] & 0xFF) == 0xFF && i + 1 < end && src[i + 1] == 0x00) {
                i++;
            }
        }
        return out.toByteArray();
    }

    private static String parseUsltPayload(byte[] data, int offset, int length) {
        int end = offset + length;
        int encoding = data[offset] & 0xFF;
        int cursor = offset + 4; // encoding (1) + language (3)
        if (cursor >= end) {
            return null;
        }
        cursor = skipNullTerminatedString(data, cursor, end, encoding);
        if (cursor >= end) {
            return null;
        }
        return decodeId3Text(data, cursor, end - cursor, encoding);
    }

    private static String parseSyltPayload(byte[] data, int offset, int length) {
        int end = offset + length;
        if (length < 8) {
            return null;
        }
        int encoding = data[offset] & 0xFF;
        // bytes 1..3: language, byte 4: timestamp format (2 = ms), byte 5: content type
        int timestampFormat = data[offset + 4] & 0xFF;
        if (timestampFormat != 2) {
            return null;
        }

        int cursor = offset + 6;
        cursor = skipNullTerminatedString(data, cursor, end, encoding);
        if (cursor >= end) {
            return null;
        }

        List<String> lines = new ArrayList<>();
        while (cursor < end) {
            int textStart = cursor;
            int nextCursor = findStringEnd(data, cursor, end, encoding);
            int textByteLen = nextCursor - textStart;
            int termBytes = isDoubleByteEncoding(encoding) ? 2 : 1;
            int afterTerm = nextCursor + termBytes;
            if (afterTerm + 4 > end) {
                break;
            }
            int timestampMs = readBigEndianInt(data, afterTerm);
            cursor = afterTerm + 4;
            if (timestampMs < 0) {
                continue;
            }

            String text = decodeId3Text(data, textStart, textByteLen, encoding);
            if (text != null) {
                text = text.replace("\r", "").replace("\n", " ").trim();
            }
            if (text != null && !text.isEmpty()) {
                int totalCs = timestampMs / 10;
                int minutes = totalCs / 6000;
                int seconds = (totalCs / 100) % 60;
                int cs = totalCs % 100;
                lines.add(String.format(Locale.ROOT, "[%02d:%02d.%02d]%s", minutes, seconds, cs, text));
            }
        }
        if (lines.isEmpty()) {
            return null;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < lines.size(); i++) {
            if (i > 0) sb.append('\n');
            sb.append(lines.get(i));
        }
        return sb.toString();
    }

    private static String parseTxxxLyricsPayload(byte[] data, int offset, int length) {
        int end = offset + length;
        int encoding = data[offset] & 0xFF;
        int descStart = offset + 1;
        int descEnd = findStringEnd(data, descStart, end, encoding);
        if (descEnd >= end) {
            return null;
        }
        String desc = decodeId3Text(data, descStart, descEnd - descStart, encoding);
        if (desc == null) {
            return null;
        }
        String normalizedDesc = desc.trim().toUpperCase(Locale.ROOT);
        if (
            !"LYRICS".equals(normalizedDesc) &&
            !"UNSYNCEDLYRICS".equals(normalizedDesc) &&
            !"SYNCHRONIZEDLYRICS".equals(normalizedDesc) &&
            !"LYRIC".equals(normalizedDesc)
        ) {
            return null;
        }
        int valStart = descEnd + (isDoubleByteEncoding(encoding) ? 2 : 1);
        if (valStart >= end) {
            return null;
        }
        return decodeId3Text(data, valStart, end - valStart, encoding);
    }

    private static boolean isDoubleByteEncoding(int encoding) {
        return encoding == 1 || encoding == 2;
    }

    private static int findStringEnd(byte[] data, int cursor, int end, int encoding) {
        if (isDoubleByteEncoding(encoding)) {
            int p = cursor;
            while (p + 1 < end) {
                if (data[p] == 0 && data[p + 1] == 0) {
                    return p;
                }
                p += 2;
            }
            return end;
        }
        int p = cursor;
        while (p < end) {
            if (data[p] == 0) {
                return p;
            }
            p++;
        }
        return end;
    }

    private static int skipNullTerminatedString(byte[] data, int cursor, int end, int encoding) {
        int strEnd = findStringEnd(data, cursor, end, encoding);
        if (strEnd >= end) {
            return end;
        }
        return strEnd + (isDoubleByteEncoding(encoding) ? 2 : 1);
    }

    private static String decodeId3Text(byte[] data, int offset, int length, int encoding) {
        if (length <= 0) {
            return "";
        }
        byte[] textBytes = new byte[length];
        System.arraycopy(data, offset, textBytes, 0, length);

        switch (encoding) {
            case 1:
                return decodeUtf16WithOptionalBom(textBytes);
            case 2:
                return new String(textBytes, StandardCharsets.UTF_16BE).trim();
            case 3:
                return new String(textBytes, StandardCharsets.UTF_8).trim();
            default:
                return decodeLyricsBytes(textBytes);
        }
    }

    private static String decodeUtf16WithOptionalBom(byte[] textBytes) {
        if (textBytes.length >= 2) {
            int b0 = textBytes[0] & 0xFF;
            int b1 = textBytes[1] & 0xFF;
            if (b0 == 0xFF && b1 == 0xFE) {
                return new String(textBytes, 2, textBytes.length - 2, StandardCharsets.UTF_16LE).trim();
            }
            if (b0 == 0xFE && b1 == 0xFF) {
                return new String(textBytes, 2, textBytes.length - 2, StandardCharsets.UTF_16BE).trim();
            }
        }
        return new String(textBytes, StandardCharsets.UTF_16LE).trim();
    }

    // ==================== FLAC / Vorbis Comment ====================

    private static String extractFlacVorbisLyrics(byte[] data) {
        if (data.length < 8 || data[0] != 'f' || data[1] != 'L' || data[2] != 'a' || data[3] != 'C') {
            return null;
        }
        int pos = 4;
        boolean isLast = false;
        while (!isLast && pos + 4 <= data.length) {
            int headerByte = data[pos] & 0xFF;
            isLast = (headerByte & 0x80) != 0;
            int blockType = headerByte & 0x7F;
            int blockLength =
                ((data[pos + 1] & 0xFF) << 16) |
                ((data[pos + 2] & 0xFF) << 8) |
                (data[pos + 3] & 0xFF);
            pos += 4;
            if (blockLength < 0 || pos + blockLength > data.length) {
                break;
            }
            if (blockType == 4) {
                String lyrics = parseVorbisCommentBlock(data, pos, blockLength);
                if (lyrics != null && !lyrics.isEmpty()) {
                    return lyrics;
                }
            }
            pos += blockLength;
        }
        return null;
    }

    private static String parseVorbisCommentBlock(byte[] data, int offset, int length) {
        int end = offset + length;
        int pos = offset;
        if (pos + 4 > end) {
            return null;
        }
        int vendorLen = readLittleEndianInt(data, pos);
        pos += 4;
        if (vendorLen < 0 || pos + vendorLen + 4 > end) {
            return null;
        }
        pos += vendorLen;
        int commentCount = readLittleEndianInt(data, pos);
        pos += 4;

        String synced = null;
        String lyrics = null;
        String fallback = null;

        for (int i = 0; i < commentCount && pos + 4 <= end; i++) {
            int commentLen = readLittleEndianInt(data, pos);
            pos += 4;
            if (commentLen < 0 || pos + commentLen > end) {
                break;
            }
            String entry = new String(data, pos, commentLen, StandardCharsets.UTF_8);
            pos += commentLen;
            int eq = entry.indexOf('=');
            if (eq > 0) {
                String key = entry.substring(0, eq).trim().toUpperCase(Locale.ROOT);
                String val = entry.substring(eq + 1).trim();
                if (val.isEmpty()) continue;

                if ("SYNCHRONIZEDLYRICS".equals(key)) {
                    synced = val;
                } else if ("LYRICS".equals(key)) {
                    lyrics = val;
                } else if ("UNSYNCEDLYRICS".equals(key) || "LYRIC".equals(key)) {
                    if (fallback == null) fallback = val;
                }
            }
        }
        if (synced != null) return synced;
        if (lyrics != null) return lyrics;
        return fallback;
    }

    // ==================== MP4 / M4A ====================

    private static boolean hasFtypBox(byte[] data) {
        return data.length >= 12 && data[4] == 'f' && data[5] == 't' && data[6] == 'y' && data[7] == 'p';
    }

    private static String extractMp4Lyrics(byte[] data) {
        int[] moov = findAtom(data, 0, data.length, "moov");
        if (moov == null) return null;
        return extractMp4LyricsFromMoovPayload(data, moov[0], moov[1]);
    }

    private static String extractMp4LyricsFromMoovPayload(byte[] data, int moovStart, int moovEnd) {
        int[] udta = findAtom(data, moovStart, moovEnd, "udta");
        if (udta == null) return null;
        int[] meta = findAtom(data, udta[0], udta[1], "meta");
        if (meta == null || meta[0] + 4 > meta[1]) return null;
        int[] ilst = findAtom(data, meta[0] + 4, meta[1], "ilst");
        if (ilst == null) return null;

        int pos = ilst[0];
        int end = ilst[1];
        String freeformFallback = null;

        while (pos + 8 <= end) {
            long size32 = readBigEndianInt(data, pos) & 0xFFFFFFFFL;
            int headerLen = 8;
            long atomSize = size32;
            if (size32 == 1L && pos + 16 <= end) {
                atomSize = readBigEndianLong(data, pos + 8);
                headerLen = 16;
            }
            if (atomSize < headerLen || pos + atomSize > end) {
                break;
            }
            int boxEnd = (int) (pos + atomSize);

            // \u00A9lyr atom in ISO-8859-1
            if (
                (data[pos + 4] & 0xFF) == 0xA9 &&
                data[pos + 5] == 'l' &&
                data[pos + 6] == 'y' &&
                data[pos + 7] == 'r'
            ) {
                int[] dataAtom = findAtom(data, pos + headerLen, boxEnd, "data");
                if (dataAtom != null && dataAtom[0] + 8 < dataAtom[1]) {
                    int payloadStart = dataAtom[0] + 8;
                    int payloadLen = dataAtom[1] - payloadStart;
                    String text = new String(data, payloadStart, payloadLen, StandardCharsets.UTF_8).trim();
                    if (!text.isEmpty()) {
                        return text;
                    }
                }
            } else if (
                data[pos + 4] == '-' &&
                data[pos + 5] == '-' &&
                data[pos + 6] == '-' &&
                data[pos + 7] == '-' &&
                freeformFallback == null
            ) {
                int[] nameAtom = findAtom(data, pos + headerLen, boxEnd, "name");
                int[] dataAtom = findAtom(data, pos + headerLen, boxEnd, "data");
                if (nameAtom != null && nameAtom[0] + 4 < nameAtom[1] && dataAtom != null && dataAtom[0] + 8 < dataAtom[1]) {
                    String attrName = new String(
                        data,
                        nameAtom[0] + 4,
                        nameAtom[1] - (nameAtom[0] + 4),
                        StandardCharsets.UTF_8
                    ).trim().toUpperCase(Locale.ROOT);
                    if ("LYRICS".equals(attrName) || "LYRIC".equals(attrName)) {
                        String text = new String(
                            data,
                            dataAtom[0] + 8,
                            dataAtom[1] - (dataAtom[0] + 8),
                            StandardCharsets.UTF_8
                        ).trim();
                        if (!text.isEmpty()) {
                            freeformFallback = text;
                        }
                    }
                }
            }
            pos = boxEnd;
        }
        return freeformFallback;
    }

    private static int[] findAtom(byte[] data, int start, int end, String fourCc) {
        int pos = start;
        while (pos + 8 <= end) {
            long size32 = readBigEndianInt(data, pos) & 0xFFFFFFFFL;
            int headerLen = 8;
            long size = size32;
            if (size32 == 1L && pos + 16 <= end) {
                size = readBigEndianLong(data, pos + 8);
                headerLen = 16;
            }
            if (size < headerLen || pos + size > end) {
                break;
            }
            String type = new String(data, pos + 4, 4, StandardCharsets.ISO_8859_1);
            int boxEnd = (int) (pos + size);
            if (fourCc.equals(type)) {
                return new int[] { pos + headerLen, boxEnd };
            }
            pos = boxEnd;
        }
        return null;
    }

    // ==================== Byte & Stream Helpers ====================

    private static byte[] readBoundedBytes(InputStream is, int maxBytes) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int total = 0;
        int read;
        while (total < maxBytes && (read = is.read(buffer, 0, Math.min(buffer.length, maxBytes - total))) != -1) {
            out.write(buffer, 0, read);
            total += read;
        }
        return out.toByteArray();
    }

    private static byte[] readExactOrAvailable(InputStream is, int size) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream(Math.min(size, 65536));
        byte[] buf = new byte[8192];
        int remaining = size;
        while (remaining > 0) {
            int read = is.read(buf, 0, Math.min(buf.length, remaining));
            if (read == -1) break;
            out.write(buf, 0, read);
            remaining -= read;
        }
        return out.toByteArray();
    }

    private static int readUpTo(InputStream is, byte[] buf, int len) throws IOException {
        int total = 0;
        while (total < len) {
            int read = is.read(buf, total, len - total);
            if (read == -1) break;
            total += read;
        }
        return total;
    }

    private static boolean readFully(InputStream is, byte[] buf, int offset, int len) throws IOException {
        int total = 0;
        while (total < len) {
            int read = is.read(buf, offset + total, len - total);
            if (read == -1) return false;
            total += read;
        }
        return true;
    }

    private static boolean skipFully(InputStream is, long bytesToSkip) throws IOException {
        long remaining = bytesToSkip;
        byte[] discard = null;
        while (remaining > 0) {
            long skipped = is.skip(remaining);
            if (skipped > 0) {
                remaining -= skipped;
            } else {
                if (discard == null) {
                    discard = new byte[4096];
                }
                int read = is.read(discard, 0, (int) Math.min(discard.length, remaining));
                if (read == -1) {
                    return false;
                }
                remaining -= read;
            }
        }
        return true;
    }

    private static int readSyncSafeInt(byte[] data, int offset) {
        return (
            ((data[offset] & 0x7F) << 21) |
            ((data[offset + 1] & 0x7F) << 14) |
            ((data[offset + 2] & 0x7F) << 7) |
            (data[offset + 3] & 0x7F)
        );
    }

    private static int readBigEndianInt(byte[] data, int offset) {
        return (
            ((data[offset] & 0xFF) << 24) |
            ((data[offset + 1] & 0xFF) << 16) |
            ((data[offset + 2] & 0xFF) << 8) |
            (data[offset + 3] & 0xFF)
        );
    }

    private static long readBigEndianLong(byte[] data, int offset) {
        return (
            ((long) (data[offset] & 0xFF) << 56) |
            ((long) (data[offset + 1] & 0xFF) << 48) |
            ((long) (data[offset + 2] & 0xFF) << 40) |
            ((long) (data[offset + 3] & 0xFF) << 32) |
            ((long) (data[offset + 4] & 0xFF) << 24) |
            ((long) (data[offset + 5] & 0xFF) << 16) |
            ((long) (data[offset + 6] & 0xFF) << 8) |
            ((long) (data[offset + 7] & 0xFF))
        );
    }

    private static int readLittleEndianInt(byte[] data, int offset) {
        return (
            (data[offset] & 0xFF) |
            ((data[offset + 1] & 0xFF) << 8) |
            ((data[offset + 2] & 0xFF) << 16) |
            ((data[offset + 3] & 0xFF) << 24)
        );
    }
}
