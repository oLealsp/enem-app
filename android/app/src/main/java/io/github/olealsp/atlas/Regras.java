package io.github.olealsp.atlas;

import java.time.*;
import java.util.*;

/** Contas dos avisos e da bateria do widget, sem Android, com testes em src/test. */
final class Regras {
  static final long HORA = 3600000L;

  /** próxima vez de um aviso, estritamente depois de "agora". m = minuto do dia; dias: 0 = domingo … 6 = sábado (igual ao site); 0 se não há dia ligado */
  static long proximo(int m, int[] dias, long agora, ZoneId z) {
    ZonedDateTime n = Instant.ofEpochMilli(agora).atZone(z);
    for (int k = 0; k <= 7; k++) {
      LocalDate d = n.toLocalDate().plusDays(k); if (!tem(dias, d.getDayOfWeek().getValue() % 7)) continue;
      long t = d.atTime(m / 60, m % 60).atZone(z).toInstant().toEpochMilli(); if (t > agora) return t;
    }
    return 0;
  }
  static boolean tem(int[] l, int x) { for (int y : l) if (y == x) return true; return false; }
  static String dia(long ts, ZoneId z) { return Instant.ofEpochMilli(ts).atZone(z).toLocalDate().toString(); }

  /** texto do dia: muda a cada dia, sempre o mesmo dentro do dia */
  static String texto(List<String> l, long ts, ZoneId z) { return l.isEmpty() ? "" : l.get((int) Math.floorMod(Instant.ofEpochMilli(ts).atZone(z).toLocalDate().toEpochDay(), (long) l.size())); }

  /** um aviso só aparece se ainda falta fazer. itens = [[id, nome]] do resumo de sábado: diz só o que falta; null = não mostrar */
  static String oQueFalta(String id, List<String[]> itens, Set<String> feitos, String texto) {
    if (itens.isEmpty()) return feitos.contains(id) ? null : texto;
    List<String> f = new ArrayList<>(); for (String[] i : itens) if (!feitos.contains(i[0])) f.add(i[1]);
    return f.isEmpty() ? null : "Ainda falta: " + String.join(" e ", f) + ". " + texto;
  }

  /** bateria (0 a 1) na hora pedida, pela curva que o site calculou: um ponto a cada "passo" ms desde t0. -1 = curva velha demais, melhor não mostrar número */
  static double nivel(long t0, long passo, double[] v, long agora) {
    if (v.length == 0 || passo <= 0) return -1;
    double x = (agora - t0) / (double) passo; if (x < 0) return v[0]; int i = (int) x;
    if (i >= v.length - 1) return agora - (t0 + passo * (v.length - 1)) > 2 * HORA ? -1 : v[v.length - 1];
    return v[i] + (v[i + 1] - v[i]) * (x - i);
  }
  private Regras() { }
}
