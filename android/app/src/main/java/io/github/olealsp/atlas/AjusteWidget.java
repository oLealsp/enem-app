package io.github.olealsp.atlas;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.*;
import android.graphics.drawable.*;
import android.os.Bundle;
import android.view.*;
import android.widget.*;
import org.json.*;

/** Ajuste do widget: formato, transparência, número e cor. Abre ao colocar e depois, segurando o widget. */
public class AjusteWidget extends Activity {
  private int id; private JSONObject a; private ImageView ver; private final java.util.List<Runnable> pinta = new java.util.ArrayList<>();

  @Override protected void onCreate(Bundle s) {
    super.onCreate(s); setResult(RESULT_CANCELED); id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0); if (id == 0) { finish(); return; }
    a = Guarda.obj(this, "w" + id); if (s != null && s.getString("a") != null) try { a = new JSONObject(s.getString("a")); } catch (JSONException e) { /* fica o guardado */ }
    LinearLayout t = new LinearLayout(this); t.setOrientation(LinearLayout.VERTICAL); int m = px(20); t.setPadding(m, m, m, m);
    TextView h = texto("Como o cérebro aparece", 21); h.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD)); t.addView(h);
    ver = new ImageView(this); ver.setBackground(papel()); ver.setPadding(px(12), px(12), px(12), px(12)); LinearLayout.LayoutParams v = new LinearLayout.LayoutParams(-1, px(210)); v.topMargin = px(14); t.addView(ver, v);
    grupo(t, "Formato", "f", "atlas", new String[][] { { "atlas", "Atlas" }, { "sombra", "Sombra" }, { "discreto", "Só o anel" } });
    grupo(t, "Cor do traço", "cor", "claro", new String[][] { { "claro", "Clara" }, { "escuro", "Escura" } });
    grupo(t, "Porcentagem", "num", "true", new String[][] { { "true", "Mostrar" }, { "false", "Esconder" } });
    t.addView(rotulo("Força")); SeekBar b = new SeekBar(this); b.setMax(80); b.setProgress(a.optInt("op", 100) - 20); b.setPadding(px(12), px(10), px(12), px(10)); b.setContentDescription("Força do desenho"); b.getProgressDrawable().setTint(Widget.AMBAR); b.getThumb().setTint(Widget.AMBAR);
    b.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() { public void onProgressChanged(SeekBar x, int p, boolean u) { por("op", p + 20); } public void onStartTrackingTouch(SeekBar x) { } public void onStopTrackingTouch(SeekBar x) { } }); t.addView(b);
    Button ok = botao("Pronto"); ok.setTextColor(0xFF1A1917); ok.setBackground(pilula(Widget.MARFIM, 0)); ok.setOnClickListener(x -> pronto()); LinearLayout.LayoutParams o = new LinearLayout.LayoutParams(-1, px(52)); o.topMargin = px(14); t.addView(ok, o);
    ScrollView r = new ScrollView(this); r.addView(t); setContentView(r); getWindow().setLayout(-1, -2); mostra();
  }
  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); if (a != null) o.putString("a", a.toString()); }
  private void pronto() { Guarda.por(this, "w" + id, a.toString()); Widget.um(this, AppWidgetManager.getInstance(this), id); setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)); finish(); }
  private void por(String k, Object v) { try { a.put(k, v); } catch (JSONException e) { return; } mostra(); }
  private void mostra() { ver.setImageBitmap(Widget.desenha(this, a, px(190), px(190), System.currentTimeMillis())); for (Runnable r : pinta) r.run(); }
  private void grupo(LinearLayout t, String nome, String k, String padrao, String[][] l) {
    t.addView(rotulo(nome)); LinearLayout g = new LinearLayout(this); t.addView(g);
    for (String[] x : l) { Button b = botao(x[1]); LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, px(48), 1); p.setMarginEnd(px(6)); g.addView(b, p); b.setOnClickListener(w -> por(k, k.equals("num") ? (Object) x[0].equals("true") : x[0]));
      pinta.add(() -> { boolean on = String.valueOf(a.opt(k) == null ? padrao : a.opt(k)).equals(x[0]); b.setBackground(on ? pilula(Widget.MARFIM, 0) : pilula(0, 0x55EDE4D0)); b.setTextColor(on ? 0xFF1A1917 : Widget.MARFIM); b.setSelected(on); }); }
  }
  private TextView texto(String s, float sp) { TextView v = new TextView(this); v.setText(s); v.setTextSize(sp); v.setTextColor(Widget.MARFIM); return v; }
  private TextView rotulo(String s) { TextView v = texto(s, 14); v.setAlpha(.75f); v.setPadding(0, px(14), 0, px(6)); return v; }
  private Button botao(String s) { Button b = new Button(this); b.setText(s); b.setAllCaps(false); b.setTextSize(15); b.setStateListAnimator(null); b.setPadding(px(4), 0, px(4), 0); return b; }
  private GradientDrawable pilula(int cor, int borda) { GradientDrawable d = new GradientDrawable(); d.setCornerRadius(px(26)); d.setColor(cor); if (borda != 0) d.setStroke(px(1), borda); return d; }
  private Drawable papel() { GradientDrawable d = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[] { 0xFF31566B, 0xFF7C5A3C, 0xFFB98A55 }); d.setCornerRadius(px(16)); return d; }
  private int px(float d) { return Math.round(d * getResources().getDisplayMetrics().density); }
}
