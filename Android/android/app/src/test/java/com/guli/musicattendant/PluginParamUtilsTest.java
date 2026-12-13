package com.guli.musicattendant;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;

import com.guli.musicattendant.plugin.PluginParamUtils;
import org.junit.Test;

public class PluginParamUtilsTest {

    @Test
    public void testCoerceLong() {
        assertEquals(Long.valueOf(1L), PluginParamUtils.coerceLong(Integer.valueOf(1)));
        assertEquals(Long.valueOf(42L), PluginParamUtils.coerceLong(Integer.valueOf(42)));
        assertEquals(
            Long.valueOf(9007199254740991L),
            PluginParamUtils.coerceLong(Long.valueOf(9007199254740991L))
        );
        assertEquals(Long.valueOf(42L), PluginParamUtils.coerceLong(Double.valueOf(42.0)));
        assertEquals(Long.valueOf(123L), PluginParamUtils.coerceLong("123"));
        assertEquals(Long.valueOf(456L), PluginParamUtils.coerceLong(" 456 "));

        assertNull(PluginParamUtils.coerceLong(Double.NaN));
        assertNull(PluginParamUtils.coerceLong(Double.POSITIVE_INFINITY));
        assertNull(PluginParamUtils.coerceLong("  "));
        assertNull(PluginParamUtils.coerceLong("abc"));
        assertNull(PluginParamUtils.coerceLong(Boolean.TRUE));
        assertNull(PluginParamUtils.coerceLong(null));
    }

    @Test
    public void testCoerceInt() {
        assertEquals(42, PluginParamUtils.coerceInt(Integer.valueOf(42), -1));
        assertEquals(123456, PluginParamUtils.coerceInt(Long.valueOf(123456L), -1));
        assertEquals(42, PluginParamUtils.coerceInt(Double.valueOf(42.0), -1));
        assertEquals(123, PluginParamUtils.coerceInt("123", -1));
        assertEquals(99, PluginParamUtils.coerceInt(" 99 ", -1));

        assertEquals(-1, PluginParamUtils.coerceInt(Double.NaN, -1));
        assertEquals(-1, PluginParamUtils.coerceInt(Double.POSITIVE_INFINITY, -1));
        assertEquals(-1, PluginParamUtils.coerceInt("  ", -1));
        assertEquals(-1, PluginParamUtils.coerceInt("abc", -1));
        assertEquals(-1, PluginParamUtils.coerceInt(Boolean.FALSE, -1));
        assertEquals(-1, PluginParamUtils.coerceInt(null, -1));
    }

    @Test
    public void testCoerceNonNullString() {
        assertEquals("", PluginParamUtils.coerceNonNullString(null));
        assertEquals("hello", PluginParamUtils.coerceNonNullString("hello"));
        assertEquals("42", PluginParamUtils.coerceNonNullString(Integer.valueOf(42)));
        assertEquals("true", PluginParamUtils.coerceNonNullString(Boolean.TRUE));
    }
}
