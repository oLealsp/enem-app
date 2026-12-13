"""Uso: python3 fonte/inep/itens.py 2009 2010 ... (grava em /tmp/inep-itens, fora do repositório).
Baixa só o ITENS_PROVA_AAAA.csv de dentro do zip de microdados do INEP, com pedidos de intervalo (Range)."""
import io, sys, os, zipfile, requests

AQUI = os.path.dirname(os.path.abspath(__file__))
# O servidor do INEP não manda o certificado intermediário (RNP ICPEdu GR46, emitido pela GlobalSign Root R46).
# Juntamos as autoridades do sistema com esse intermediário; a cadeia continua sendo verificada até a raiz.
CA = '/tmp/inep-ca.crt'
open(CA, 'w').write(open('/etc/ssl/certs/ca-certificates.crt').read() + open(os.path.join(AQUI, 'rnp-icpedu-gr46-ov-tls-ca-2025.pem')).read())
URL = 'https://download.inep.gov.br/microdados/microdados_enem_{}.zip'


class Remoto(io.RawIOBase):
    def __init__(self, url):
        self.url, self.s, self.pos = url, requests.Session(), 0
        r = self.s.head(url, verify=CA, timeout=60)
        r.raise_for_status()
        self.tam = int(r.headers['Content-Length'])

    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.pos

    def seek(self, off, whence=0):
        self.pos = off if whence == 0 else (self.pos + off if whence == 1 else self.tam + off)
        return self.pos

    def read(self, n=-1):
        if n is None or n < 0: n = self.tam - self.pos
        if n == 0 or self.pos >= self.tam: return b''
        fim = min(self.pos + n, self.tam) - 1
        r = self.s.get(self.url, headers={'Range': f'bytes={self.pos}-{fim}'}, verify=CA, timeout=300)
        r.raise_for_status()
        b = r.content
        self.pos += len(b)
        return b

    def readinto(self, buf):
        b = self.read(len(buf)); buf[:len(b)] = b; return len(b)


def baixa(ano, destino):
    z = zipfile.ZipFile(io.BufferedReader(Remoto(URL.format(ano)), buffer_size=1 << 20))
    nomes = [n for n in z.namelist() if 'ITENS_PROVA' in n.upper() and n.lower().endswith('.csv')]
    if not nomes:
        print(ano, 'sem ITENS_PROVA', [n for n in z.namelist() if n.lower().endswith('.csv')]); return
    os.makedirs(destino, exist_ok=True)
    with z.open(nomes[0]) as f, open(f'{destino}/ITENS_PROVA_{ano}.csv', 'wb') as o:
        o.write(f.read())
    print(ano, nomes[0], os.path.getsize(f'{destino}/ITENS_PROVA_{ano}.csv'))


if __name__ == '__main__':
    for a in sys.argv[1:]:
        baixa(int(a), '/tmp/inep-itens')
