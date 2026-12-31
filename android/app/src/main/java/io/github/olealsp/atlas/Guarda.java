package io.github.olealsp.atlas;

import android.content.*;
import org.json.*;
import java.util.*;

/** O pouco que a parte nativa guarda: horários dos avisos, feitos do dia, curva da bateria e ajustes do widget. Os dados do dono ficam no próprio site, dentro do aplicativo. */
final class Guarda {
  static SharedPreferences p(Context c) { return c.getSharedPreferences("atlas", Context.MODE_PRIVATE); }
  static JSONObject obj(Context c, String k) { try { return new JSONObject(p(c).getString(k, "{}")); } catch (JSONException e) { return new JSONObject(); } }
  static void por(Context c, String k, String v) { p(c).edit().putString(k, v).apply(); }

  static Set<String> feitos(Context c, String dia) {
    JSONObject o = obj(c, "feitos"); Set<String> s = new HashSet<>(); if (!dia.equals(o.optString("d"))) return s;
    JSONArray l = o.optJSONArray("feitos"); for (int i = 0; l != null && i < l.length(); i++) s.add(l.optString(i)); return s;
  }
  static List<JSONObject> avisos(Context c) {
    List<JSONObject> o = new ArrayList<>(); if (!p(c).getBoolean("avisos_on", false)) return o;
    JSONArray l = obj(c, "avisos").optJSONArray("avisos"); for (int i = 0; l != null && i < l.length(); i++) { JSONObject a = l.optJSONObject(i); if (a != null && !a.optString("id").isEmpty()) o.add(a); } return o;
  }
  static int[] dias(JSONObject a) { JSONArray l = a.optJSONArray("dias"); int[] d = new int[l == null ? 0 : l.length()]; for (int i = 0; i < d.length; i++) d[i] = l.optInt(i, -1); return d; }
  static double[] curva(JSONObject o) { JSONArray l = o.optJSONArray("v"); double[] v = new double[l == null ? 0 : l.length()]; for (int i = 0; i < v.length; i++) v[i] = l.optDouble(i, 0); return v; }
  private Guarda() { }
}
