package io.github.olealsp.atlas;

import static org.junit.Assert.*;
import java.time.*;
import java.util.*;
import org.junit.Test;

public class RegrasTest {
  static final ZoneId SP = ZoneId.of("America/Sao_Paulo"); static final int[] TODOS = { 0, 1, 2, 3, 4, 5, 6 };
  static long em(int a, int m, int d, int h, int n) { return ZonedDateTime.of(a, m, d, h, n, 0, 0, SP).toInstant().toEpochMilli(); }

  @Test public void proximaVezDoAviso() {
    long qua = em(2026, 12, 30, 21, 54); // quarta-feira
    assertEquals(em(2026, 12, 30, 22, 0), Regras.proximo(22 * 60, TODOS, qua, SP)); assertEquals(em(2026, 12, 31, 8, 0), Regras.proximo(8 * 60, TODOS, qua, SP));
    assertEquals("na hora exata, já é a próxima", em(2026, 12, 31, 21, 54), Regras.proximo(21 * 60 + 54, TODOS, qua, SP));
    assertEquals("sábado", em(2027, 1, 2, 9, 0), Regras.proximo(9 * 60, new int[] { 6 }, qua, SP)); assertEquals("domingo é 0", em(2027, 1, 3, 9, 0), Regras.proximo(9 * 60, new int[] { 0 }, qua, SP));
    assertEquals("só hoje da semana, já passou: semana que vem", em(2027, 1, 6, 8, 0), Regras.proximo(8 * 60, new int[] { 3 }, qua, SP)); assertEquals("nenhum dia ligado", 0, Regras.proximo(8 * 60, new int[0], qua, SP)); assertEquals(0, Regras.proximo(8 * 60, new int[] { 9, -1 }, qua, SP));
  }
  @Test public void horarioDeVeraoNaoPulaNemRepete() {
    ZoneId ny = ZoneId.of("America/New_York"); long antes = ZonedDateTime.of(2027, 3, 13, 12, 0, 0, 0, ny).toInstant().toEpochMilli(); // na madrugada de 14/3, 2h30 não existe
    long t = Regras.proximo(150, TODOS, antes, ny); assertTrue(t > antes); assertEquals(LocalDate.of(2027, 3, 14), Instant.ofEpochMilli(t).atZone(ny).toLocalDate());
  }
  @Test public void soChegaOQueFalta() {
    Set<String> f = new HashSet<>(List.of("estudo")); List<String[]> sab = List.of(new String[] { "estudo", "estudo" }, new String[] { "treino", "treino" });
    assertNull(Regras.oQueFalta("estudo", List.of(), f, "x")); assertEquals("x", Regras.oQueFalta("treino", List.of(), f, "x")); assertEquals("Ainda falta: treino. x", Regras.oQueFalta("sabado", sab, f, "x"));
    f.add("treino"); assertNull(Regras.oQueFalta("sabado", sab, f, "x")); assertEquals("Ainda falta: estudo e treino. x", Regras.oQueFalta("sabado", sab, Set.of(), "x"));
  }
  @Test public void textoMudaPorDia() {
    List<String> l = List.of("a", "b", "c"); long t = em(2026, 12, 30, 8, 0); String x = Regras.texto(l, t, SP); assertEquals(x, Regras.texto(l, em(2026, 12, 30, 23, 59), SP)); assertNotEquals(x, Regras.texto(l, em(2026, 12, 31, 0, 1), SP)); assertEquals("", Regras.texto(List.of(), t, SP));
  }
  @Test public void bateriaDoWidget() {
    long t = em(2026, 12, 30, 21, 30), p = 1800000; double[] v = { .4, .3, .2 }; assertEquals(.4, Regras.nivel(t, p, v, t), 1e-9); assertEquals(.35, Regras.nivel(t, p, v, t + p / 2), 1e-9); assertEquals(.2, Regras.nivel(t, p, v, t + 2 * p), 1e-9);
    assertEquals("relógio atrasado", .4, Regras.nivel(t, p, v, t - 1), 1e-9); assertEquals("curva acabou há pouco", .2, Regras.nivel(t, p, v, t + 3 * p), 1e-9); assertEquals("dias sem abrir: sem número, em vez de número errado", -1, Regras.nivel(t, p, v, t + 20 * p), 0); assertEquals(-1, Regras.nivel(0, 0, new double[0], t), 0);
  }
  @Test public void enderecosDoSite() {
    String b = Site.BASE; assertEquals("apps/hub/index.html", Site.caminho(b + "apps/hub/")); assertEquals("index.html", Site.caminho(b)); assertEquals("apps/enem/index.html", Site.caminho(b + "apps/enem/?x=1#hoje")); assertEquals("apps/enem/aulas/a.js", Site.caminho(b + "apps/enem/aulas/a.js?v=1"));
    assertNull(Site.caminho("https://exemplo.com/apps/hub/")); assertNull(Site.caminho(b + "../outro/")); assertNull(Site.caminho(b + "%2e%2e/x")); assertNull(Site.caminho(null)); assertEquals("https://olealsp.github.io", Site.ORIGEM); assertFalse(Site.nosso("https://olealsp.github.io.exemplo.com/enem-app/")); assertEquals("text/javascript", Site.tipo("a/b.js"));
  }
}
