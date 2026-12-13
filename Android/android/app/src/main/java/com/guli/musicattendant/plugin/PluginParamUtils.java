package com.guli.musicattendant.plugin;

import androidx.annotation.Nullable;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONObject;

/**
 * Type-safe parameter coercion helpers for Capacitor PluginCall / JSONObject payloads.
 * Works around Capacitor PluginCall.getLong() only matching boxed Long when JSONTokener
 * deserializes JSON integers as Integer.
 */
public final class PluginParamUtils {

    private PluginParamUtils() {}

    @Nullable
    public static Long coerceLong(@Nullable Object value) {
        if (value == null || value == JSONObject.NULL) {
            return null;
        }
        if (value instanceof Number) {
            if (value instanceof Double) {
                double d = (Double) value;
                if (!Double.isFinite(d)) {
                    return null;
                }
            } else if (value instanceof Float) {
                float f = (Float) value;
                if (!Float.isFinite(f)) {
                    return null;
                }
            }
            return ((Number) value).longValue();
        }
        if (value instanceof String) {
            String trimmed = ((String) value).trim();
            if (trimmed.isEmpty()) {
                return null;
            }
            try {
                return Long.parseLong(trimmed);
            } catch (NumberFormatException ignored) {
                return null;
            }
        }
        return null;
    }

    public static int coerceInt(@Nullable Object value, int defaultValue) {
        Integer parsed = coerceIntNullable(value);
        return parsed != null ? parsed : defaultValue;
    }

    @Nullable
    public static Integer coerceIntNullable(@Nullable Object value) {
        if (value == null || value == JSONObject.NULL) {
            return null;
        }
        if (value instanceof Number) {
            if (value instanceof Double) {
                double d = (Double) value;
                if (!Double.isFinite(d)) {
                    return null;
                }
            } else if (value instanceof Float) {
                float f = (Float) value;
                if (!Float.isFinite(f)) {
                    return null;
                }
            }
            return ((Number) value).intValue();
        }
        if (value instanceof String) {
            String trimmed = ((String) value).trim();
            if (trimmed.isEmpty()) {
                return null;
            }
            try {
                return Integer.parseInt(trimmed);
            } catch (NumberFormatException ignored) {
                return null;
            }
        }
        return null;
    }

    public static String coerceNonNullString(@Nullable Object value) {
        if (value == null || value == JSONObject.NULL) {
            return "";
        }
        return value.toString();
    }

    @Nullable
    public static Long getLong(@Nullable PluginCall call, String name) {
        if (call == null) return null;
        JSObject data = call.getData();
        return data != null ? coerceLong(data.opt(name)) : null;
    }

    public static int getInt(@Nullable PluginCall call, String name, int defaultValue) {
        Integer val = getIntNullable(call, name);
        return val != null ? val : defaultValue;
    }

    @Nullable
    public static Integer getIntNullable(@Nullable PluginCall call, String name) {
        if (call == null) return null;
        JSObject data = call.getData();
        return data != null ? coerceIntNullable(data.opt(name)) : null;
    }

    public static String optNonNullString(@Nullable JSONObject obj, String key) {
        if (obj == null || obj.isNull(key)) {
            return "";
        }
        return obj.optString(key, "");
    }

    public static List<Long> parseLongList(@Nullable JSArray array) {
        List<Long> list = new ArrayList<>();
        if (array == null) return list;
        for (int i = 0; i < array.length(); i++) {
            Long val = coerceLong(array.opt(i));
            if (val != null && val > 0) {
                list.add(val);
            }
        }
        return list;
    }
}
