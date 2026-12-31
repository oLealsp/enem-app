package io.github.olealsp.atlas;

import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.os.Bundle;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.io.File;

/** O cérebro por cima do papel de parede: fundo transparente, anel da bateria e, se quiser, o número. */
public class Widget extends AppWidgetProvider {
  static final int MARFIM = 0xFFEDE4D0, AMBAR = 0xFFE3B95B;

  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) um(c, m, id); }
  @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { um(c, m, id); }
  @Override public void onDeleted(Context c, int[] ids) { SharedPreferences.Editor e = Guarda.p(c).edit(); for (int id : ids) e.remove("w" + id); e.apply(); }

  static void todos(Context c) { AppWidgetManager m = AppWidgetManager.getInstance(c); if (m != null) for (int id : m.getAppWidgetIds(new ComponentName(c, Widget.class))) um(c, m, id); }

  static void um(Context c, AppWidgetManager m, int id) {
    float d = c.getResources().getDisplayMetrics().density; Bundle o = m.getAppWidgetOptions(id);
    int w = Math.round(Math.max(70, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 160)) * d), h = Math.round(Math.max(70, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 160)) * d);
    /* imagem até 700 px: acima disso o Android recusa o widget */
    float k = Math.min(1f, 700f / Math.max(w, h)); RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
    v.setImageViewBitmap(R.id.img, desenha(c, Guarda.obj(c, "w" + id), Math.round(w * k), Math.round(h * k), System.currentTimeMillis()));
    v.setContentDescription(R.id.img, fala(c)); v.setOnClickPendingIntent(R.id.tudo, Avisos.abrir(c, Site.BASE + Site.HUB)); m.updateAppWidget(id, v);
  }
  static double nivel(Context c, long agora) { JSONObject o = Guarda.obj(c, "curva"); return Regras.nivel(o.optLong("t0"), o.optLong("passo"), Guarda.curva(o), agora); }
  static String fala(Context c) { double n = nivel(c, System.currentTimeMillis()); return n < 0 ? "ATLAS. Abra para ver a bateria" : "ATLAS. " + Math.round(n * 100) + "% de bateria"; }

  /** a: {f: "atlas"|"sombra"|"discreto", op: 20 a 100, num: mostrar a porcentagem, cor: "claro"|"escuro"} */
  static Bitmap desenha(Context c, JSONObject a, int w, int h, long agora) {
    Bitmap b = Bitmap.createBitmap(Math.max(1, w), Math.max(1, h), Bitmap.Config.ARGB_8888); Canvas g = new Canvas(b); String f = a.optString("f", "atlas"); boolean escuro = a.optString("cor").equals("escuro"), num = a.optBoolean("num", true);
    int op = Math.max(20, Math.min(100, a.optInt("op", 100))), tinta = escuro ? 0xFF1A1917 : MARFIM; double n = nivel(c, agora); if (n < 0) num = false;
    int camada = g.saveLayerAlpha(0, 0, w, h, Math.round(op * 2.55f));
    float txt = num ? Math.min(w, h) * (f.equals("discreto") ? 0 : .13f) : 0, area = Math.min(w, h - txt * 1.25f), cx = w / 2f, cy = (h - txt * 1.25f) / 2f, r = area / 2f * .94f, esp = Math.max(2f, area * .014f);
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(esp); p.setStrokeCap(Paint.Cap.ROUND); p.setColor(tinta); p.setAlpha(60); RectF oval = new RectF(cx - r, cy - r, cx + r, cy + r); g.drawOval(oval, p);
    if (n >= 0) { p.setColor(escuro ? 0xFF8A5A00 : AMBAR); p.setStrokeWidth(esp * 1.9f); g.drawArc(oval, -90, (float) (360 * n), false, p); }
    if (!f.equals("discreto")) {
      Bitmap i = figura(c, f + (escuro ? "-escuro" : "-claro")); if (i != null) {
        float m = r * (f.equals("sombra") ? 1.42f : 1.62f), e = Math.min(m / i.getWidth(), m / i.getHeight()); RectF q = new RectF(cx - i.getWidth() * e / 2, cy - i.getHeight() * e / 2, cx + i.getWidth() * e / 2, cy + i.getHeight() * e / 2);
        g.drawBitmap(i, null, q, new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG));
      }
    }
    if (num) {
      Paint t = new Paint(Paint.ANTI_ALIAS_FLAG); t.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD)); t.setTextAlign(Paint.Align.CENTER); t.setColor(tinta); t.setTextSize(txt > 0 ? txt : r * .62f); if (!escuro) t.setShadowLayer(t.getTextSize() * .12f, 0, 0, 0xAA000000);
      Paint.FontMetrics fm = t.getFontMetrics(); g.drawText(Math.round(n * 100) + "%", cx, txt > 0 ? h - txt * .28f : cy - (fm.ascent + fm.descent) / 2, t);
    }
    g.restoreToCount(camada); return b;
  }
  /** a última imagem que o ATLAS desenhou; antes da primeira vez, a que vem no aplicativo */
  static Bitmap figura(Context c, String f) {
    File a = new File(c.getFilesDir(), f + ".png"); Bitmap b = a.exists() ? BitmapFactory.decodeFile(a.getPath()) : null; if (b != null) return b;
    try (java.io.InputStream i = c.getAssets().open("widget/" + f + ".png")) { return BitmapFactory.decodeStream(i); } catch (java.io.IOException e) { return null; }
  }
}
