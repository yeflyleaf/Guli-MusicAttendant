package com.guli.musicattendant;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;

import com.guli.musicattendant.media.LyricsTagReader;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import org.junit.Test;

public class LyricsTagReaderTest {

    @Test
    public void testDecodeUtf8AndBomAndGb18030() {
        String sample = "[00:12.00]故里音乐助手";
        byte[] utf8 = sample.getBytes(StandardCharsets.UTF_8);
        assertEquals(sample, LyricsTagReader.decodeLyricsBytes(utf8));

        byte[] utf8Bom = concat(new byte[] { (byte) 0xEF, (byte) 0xBB, (byte) 0xBF }, utf8);
        assertEquals(sample, LyricsTagReader.decodeLyricsBytes(utf8Bom));

        byte[] utf16Le = concat(
            new byte[] { (byte) 0xFF, (byte) 0xFE },
            sample.getBytes(StandardCharsets.UTF_16LE)
        );
        assertEquals(sample, LyricsTagReader.decodeLyricsBytes(utf16Le));

        byte[] gb18030 = sample.getBytes(Charset.forName("GB18030"));
        assertEquals(sample, LyricsTagReader.decodeLyricsBytes(gb18030));
    }

    @Test
    public void testExtractId3v2UsltLyrics() throws Exception {
        String lyricText = "[00:01.00]Hello World\n[00:05.00]故里音乐";
        byte[] textBytes = lyricText.getBytes(StandardCharsets.UTF_8);

        ByteArrayOutputStream payload = new ByteArrayOutputStream();
        payload.write(3); // UTF-8
        payload.write(new byte[] { 'e', 'n', 'g' });
        payload.write(0); // empty descriptor
        payload.write(textBytes);
        byte[] payloadBytes = payload.toByteArray();

        ByteArrayOutputStream frame = new ByteArrayOutputStream();
        frame.write("USLT".getBytes(StandardCharsets.ISO_8859_1));
        frame.write(bigEndianInt(payloadBytes.length));
        frame.write(new byte[] { 0, 0 });
        frame.write(payloadBytes);
        byte[] frameBytes = frame.toByteArray();

        ByteArrayOutputStream mp3 = new ByteArrayOutputStream();
        mp3.write("ID3".getBytes(StandardCharsets.ISO_8859_1));
        mp3.write(3); // v2.3
        mp3.write(0);
        mp3.write(0);
        mp3.write(syncSafeInt(frameBytes.length));
        mp3.write(frameBytes);

        String extracted = LyricsTagReader.extractEmbeddedLyrics(mp3.toByteArray(), "mp3");
        assertNotNull(extracted);
        assertEquals(lyricText, extracted);
    }

    @Test
    public void testExtractId3v24UsltWithDataLengthIndicatorAndSyltAndTxxxAndV22() throws Exception {
        // ID3v2.4 USLT with data length indicator flag (0x01)
        String lyricText = "[00:03.00]ID3v24 Line";
        byte[] textBytes = lyricText.getBytes(StandardCharsets.UTF_8);
        ByteArrayOutputStream usltPayload = new ByteArrayOutputStream();
        usltPayload.write(3);
        usltPayload.write(new byte[] { 'e', 'n', 'g' });
        usltPayload.write(0);
        usltPayload.write(textBytes);
        byte[] rawPayload = usltPayload.toByteArray();

        ByteArrayOutputStream frame24 = new ByteArrayOutputStream();
        frame24.write("USLT".getBytes(StandardCharsets.ISO_8859_1));
        frame24.write(syncSafeInt(rawPayload.length + 4));
        frame24.write(new byte[] { 0, 0x01 }); // data length indicator flag
        frame24.write(syncSafeInt(rawPayload.length));
        frame24.write(rawPayload);

        ByteArrayOutputStream mp3v24 = new ByteArrayOutputStream();
        mp3v24.write("ID3".getBytes(StandardCharsets.ISO_8859_1));
        mp3v24.write(4);
        mp3v24.write(0);
        mp3v24.write(0);
        mp3v24.write(syncSafeInt(frame24.size()));
        mp3v24.write(frame24.toByteArray());
        assertEquals(lyricText, LyricsTagReader.extractEmbeddedLyrics(mp3v24.toByteArray(), "mp3"));

        // ID3v2.3 SYLT frame
        ByteArrayOutputStream syltPayload = new ByteArrayOutputStream();
        syltPayload.write(3); // UTF-8
        syltPayload.write(new byte[] { 'e', 'n', 'g' });
        syltPayload.write(2); // ms timestamp format
        syltPayload.write(1); // lyrics content type
        syltPayload.write(0); // empty descriptor
        syltPayload.write("First".getBytes(StandardCharsets.UTF_8));
        syltPayload.write(0);
        syltPayload.write(bigEndianInt(1250));
        syltPayload.write("Second".getBytes(StandardCharsets.UTF_8));
        syltPayload.write(0);
        syltPayload.write(bigEndianInt(5500));

        ByteArrayOutputStream syltFrame = new ByteArrayOutputStream();
        syltFrame.write("SYLT".getBytes(StandardCharsets.ISO_8859_1));
        syltFrame.write(bigEndianInt(syltPayload.size()));
        syltFrame.write(new byte[] { 0, 0 });
        syltFrame.write(syltPayload.toByteArray());

        ByteArrayOutputStream mp3Sylt = new ByteArrayOutputStream();
        mp3Sylt.write("ID3".getBytes(StandardCharsets.ISO_8859_1));
        mp3Sylt.write(3);
        mp3Sylt.write(0);
        mp3Sylt.write(0);
        mp3Sylt.write(syncSafeInt(syltFrame.size()));
        mp3Sylt.write(syltFrame.toByteArray());
        assertEquals("[00:01.25]First\n[00:05.50]Second", LyricsTagReader.extractEmbeddedLyrics(mp3Sylt.toByteArray(), "mp3"));

        // ID3v2.3 TXXX LYRICS frame
        ByteArrayOutputStream txxxPayload = new ByteArrayOutputStream();
        txxxPayload.write(3);
        txxxPayload.write("LYRICS".getBytes(StandardCharsets.UTF_8));
        txxxPayload.write(0);
        txxxPayload.write("TXXX Lyric Line".getBytes(StandardCharsets.UTF_8));

        ByteArrayOutputStream txxxFrame = new ByteArrayOutputStream();
        txxxFrame.write("TXXX".getBytes(StandardCharsets.ISO_8859_1));
        txxxFrame.write(bigEndianInt(txxxPayload.size()));
        txxxFrame.write(new byte[] { 0, 0 });
        txxxFrame.write(txxxPayload.toByteArray());

        ByteArrayOutputStream mp3Txxx = new ByteArrayOutputStream();
        mp3Txxx.write("ID3".getBytes(StandardCharsets.ISO_8859_1));
        mp3Txxx.write(3);
        mp3Txxx.write(0);
        mp3Txxx.write(0);
        mp3Txxx.write(syncSafeInt(txxxFrame.size()));
        mp3Txxx.write(txxxFrame.toByteArray());
        assertEquals("TXXX Lyric Line", LyricsTagReader.extractEmbeddedLyrics(mp3Txxx.toByteArray(), "mp3"));

        // ID3v2.2 ULT frame
        ByteArrayOutputStream ultFrame = new ByteArrayOutputStream();
        ultFrame.write("ULT".getBytes(StandardCharsets.ISO_8859_1));
        int ultSize = rawPayload.length;
        ultFrame.write((ultSize >> 16) & 0xFF);
        ultFrame.write((ultSize >> 8) & 0xFF);
        ultFrame.write(ultSize & 0xFF);
        ultFrame.write(rawPayload);

        ByteArrayOutputStream mp3v22 = new ByteArrayOutputStream();
        mp3v22.write("ID3".getBytes(StandardCharsets.ISO_8859_1));
        mp3v22.write(2);
        mp3v22.write(0);
        mp3v22.write(0);
        mp3v22.write(syncSafeInt(ultFrame.size()));
        mp3v22.write(ultFrame.toByteArray());
        assertEquals(lyricText, LyricsTagReader.extractEmbeddedLyrics(mp3v22.toByteArray(), "mp3"));
    }

    @Test
    public void testExtractFlacVorbisLyricsAndLargePictureSkipViaStream() throws Exception {
        String vendor = "guli-encoder";
        String comment = "LYRICS=[00:02.00]Flac Embedded Lyric";
        byte[] vendorBytes = vendor.getBytes(StandardCharsets.UTF_8);
        byte[] commentBytes = comment.getBytes(StandardCharsets.UTF_8);

        ByteArrayOutputStream vorbis = new ByteArrayOutputStream();
        vorbis.write(littleEndianInt(vendorBytes.length));
        vorbis.write(vendorBytes);
        vorbis.write(littleEndianInt(1));
        vorbis.write(littleEndianInt(commentBytes.length));
        vorbis.write(commentBytes);
        byte[] vorbisBytes = vorbis.toByteArray();

        ByteArrayOutputStream flac = new ByteArrayOutputStream();
        flac.write("fLaC".getBytes(StandardCharsets.ISO_8859_1));
        flac.write(0x80 | 4); // last block + VORBIS_COMMENT (4)
        flac.write((vorbisBytes.length >> 16) & 0xFF);
        flac.write((vorbisBytes.length >> 8) & 0xFF);
        flac.write(vorbisBytes.length & 0xFF);
        flac.write(vorbisBytes);

        String extracted = LyricsTagReader.extractEmbeddedLyrics(flac.toByteArray(), "flac");
        assertNotNull(extracted);
        assertEquals("[00:02.00]Flac Embedded Lyric", extracted);
        assertNull(LyricsTagReader.extractEmbeddedLyrics(new byte[] { 1, 2, 3 }, "flac"));

        // Large 5MB PICTURE block (type 6) before VORBIS_COMMENT (type 4)
        int bigPictureLen = 5 * 1024 * 1024;
        ByteArrayOutputStream streamFlac = new ByteArrayOutputStream();
        streamFlac.write("fLaC".getBytes(StandardCharsets.ISO_8859_1));
        streamFlac.write(6); // not last + PICTURE
        streamFlac.write((bigPictureLen >> 16) & 0xFF);
        streamFlac.write((bigPictureLen >> 8) & 0xFF);
        streamFlac.write(bigPictureLen & 0xFF);
        streamFlac.write(new byte[bigPictureLen]);
        streamFlac.write(0x80 | 4); // last + VORBIS_COMMENT
        streamFlac.write((vorbisBytes.length >> 16) & 0xFF);
        streamFlac.write((vorbisBytes.length >> 8) & 0xFF);
        streamFlac.write(vorbisBytes.length & 0xFF);
        streamFlac.write(vorbisBytes);

        String streamExtracted = LyricsTagReader.extractEmbeddedLyricsFromStream(
            new ByteArrayInputStream(streamFlac.toByteArray()),
            "flac"
        );
        assertEquals("[00:02.00]Flac Embedded Lyric", streamExtracted);
    }

    @Test
    public void testExtractOggVorbisAndOpusLyrics() throws Exception {
        String comment = "LYRICS=[00:04.00]Ogg Synced Line";
        byte[] vendorBytes = "guli".getBytes(StandardCharsets.UTF_8);
        byte[] commentBytes = comment.getBytes(StandardCharsets.UTF_8);

        ByteArrayOutputStream vorbisCommentPayload = new ByteArrayOutputStream();
        vorbisCommentPayload.write(littleEndianInt(vendorBytes.length));
        vorbisCommentPayload.write(vendorBytes);
        vorbisCommentPayload.write(littleEndianInt(1));
        vorbisCommentPayload.write(littleEndianInt(commentBytes.length));
        vorbisCommentPayload.write(commentBytes);

        // Ogg Vorbis: packet 0 = 0x01vorbis, packet 1 = 0x03vorbis + comments
        ByteArrayOutputStream oggVorbis = new ByteArrayOutputStream();
        byte[] idPkt = concat(new byte[] { 0x01 }, "vorbis".getBytes(StandardCharsets.ISO_8859_1));
        writeOggPage(oggVorbis, 0x02, 0, idPkt);
        byte[] cmtPkt = concat(
            concat(new byte[] { 0x03 }, "vorbis".getBytes(StandardCharsets.ISO_8859_1)),
            vorbisCommentPayload.toByteArray()
        );
        writeOggPage(oggVorbis, 0x00, 1, cmtPkt);

        assertEquals(
            "[00:04.00]Ogg Synced Line",
            LyricsTagReader.extractEmbeddedLyricsFromStream(
                new ByteArrayInputStream(oggVorbis.toByteArray()),
                "ogg"
            )
        );

        // Ogg Opus: packet 0 = OpusHead, packet 1 = OpusTags + comments
        ByteArrayOutputStream oggOpus = new ByteArrayOutputStream();
        writeOggPage(oggOpus, 0x02, 0, "OpusHead".getBytes(StandardCharsets.ISO_8859_1));
        byte[] opusCmt = concat(
            "OpusTags".getBytes(StandardCharsets.ISO_8859_1),
            vorbisCommentPayload.toByteArray()
        );
        writeOggPage(oggOpus, 0x00, 1, opusCmt);

        assertEquals(
            "[00:04.00]Ogg Synced Line",
            LyricsTagReader.extractEmbeddedLyrics(oggOpus.toByteArray(), "opus")
        );
    }

    @Test
    public void testExtractMp4LyricsWhenMoovFollowsLargeMdat() throws Exception {
        String mp4Lyric = "[00:08.00]M4A Trailing Moov";
        byte[] lyricBytes = mp4Lyric.getBytes(StandardCharsets.UTF_8);

        ByteArrayOutputStream dataAtom = new ByteArrayOutputStream();
        dataAtom.write(bigEndianInt(16 + lyricBytes.length));
        dataAtom.write("data".getBytes(StandardCharsets.ISO_8859_1));
        dataAtom.write(new byte[8]); // version/flags/reserved
        dataAtom.write(lyricBytes);

        ByteArrayOutputStream lyrAtom = new ByteArrayOutputStream();
        lyrAtom.write(bigEndianInt(8 + dataAtom.size()));
        lyrAtom.write(0xA9);
        lyrAtom.write("lyr".getBytes(StandardCharsets.ISO_8859_1));
        lyrAtom.write(dataAtom.toByteArray());

        ByteArrayOutputStream ilstAtom = makeAtom("ilst", lyrAtom.toByteArray());
        ByteArrayOutputStream metaPayload = new ByteArrayOutputStream();
        metaPayload.write(new byte[4]); // version + flags
        metaPayload.write(ilstAtom.toByteArray());
        ByteArrayOutputStream metaAtom = makeAtom("meta", metaPayload.toByteArray());
        ByteArrayOutputStream udtaAtom = makeAtom("udta", metaAtom.toByteArray());
        ByteArrayOutputStream moovAtom = makeAtom("moov", udtaAtom.toByteArray());

        // Build stream: ftyp + 5MB 64-bit extended mdat + moov
        int mdatPayloadSize = 5 * 1024 * 1024;
        ByteArrayOutputStream mp4 = new ByteArrayOutputStream();
        mp4.write(bigEndianInt(16));
        mp4.write("ftyp".getBytes(StandardCharsets.ISO_8859_1));
        mp4.write("M4A ".getBytes(StandardCharsets.ISO_8859_1));
        mp4.write(new byte[4]);

        mp4.write(bigEndianInt(1)); // 64-bit extended size indicator
        mp4.write("mdat".getBytes(StandardCharsets.ISO_8859_1));
        mp4.write(bigEndianLong(16L + mdatPayloadSize));
        mp4.write(new byte[mdatPayloadSize]);
        mp4.write(moovAtom.toByteArray());

        String extracted = LyricsTagReader.extractEmbeddedLyricsFromStream(
            new ByteArrayInputStream(mp4.toByteArray()),
            "m4a"
        );
        assertEquals(mp4Lyric, extracted);
    }

    private static void writeOggPage(ByteArrayOutputStream out, int flags, int seq, byte[] packet) throws Exception {
        out.write("OggS".getBytes(StandardCharsets.ISO_8859_1));
        out.write(0); // stream structure version
        out.write(flags);
        out.write(new byte[8]); // granule
        out.write(littleEndianInt(1)); // serial
        out.write(littleEndianInt(seq));
        out.write(littleEndianInt(0)); // checksum
        out.write(1); // 1 segment
        out.write(packet.length & 0xFF);
        out.write(packet);
    }

    private static ByteArrayOutputStream makeAtom(String fourCc, byte[] payload) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(bigEndianInt(8 + payload.length));
        out.write(fourCc.getBytes(StandardCharsets.ISO_8859_1));
        out.write(payload);
        return out;
    }

    private static byte[] concat(byte[] a, byte[] b) {
        byte[] out = new byte[a.length + b.length];
        System.arraycopy(a, 0, out, 0, a.length);
        System.arraycopy(b, 0, out, a.length, b.length);
        return out;
    }

    private static byte[] bigEndianInt(int v) {
        return new byte[] {
            (byte) ((v >> 24) & 0xFF),
            (byte) ((v >> 16) & 0xFF),
            (byte) ((v >> 8) & 0xFF),
            (byte) (v & 0xFF),
        };
    }

    private static byte[] bigEndianLong(long v) {
        return new byte[] {
            (byte) ((v >> 56) & 0xFF),
            (byte) ((v >> 48) & 0xFF),
            (byte) ((v >> 40) & 0xFF),
            (byte) ((v >> 32) & 0xFF),
            (byte) ((v >> 24) & 0xFF),
            (byte) ((v >> 16) & 0xFF),
            (byte) ((v >> 8) & 0xFF),
            (byte) (v & 0xFF),
        };
    }

    private static byte[] littleEndianInt(int v) {
        return new byte[] {
            (byte) (v & 0xFF),
            (byte) ((v >> 8) & 0xFF),
            (byte) ((v >> 16) & 0xFF),
            (byte) ((v >> 24) & 0xFF),
        };
    }

    private static byte[] syncSafeInt(int v) {
        return new byte[] {
            (byte) ((v >> 21) & 0x7F),
            (byte) ((v >> 14) & 0x7F),
            (byte) ((v >> 7) & 0x7F),
            (byte) (v & 0x7F),
        };
    }
}
