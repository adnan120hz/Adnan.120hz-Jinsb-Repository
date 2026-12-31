# Audit iOS 18 CC 1.4.3

Basis 1.4.2 blur 15%. Screenshot connectivity expanded: card abu/putih tidak rata. Penyebab: card CCUIControlTemplateView (probe 317x68/151x151) dicat bgSoft dark(0.075); di era 42% bgSoft dark(0.21) approve. Fix hanya card itu di sheet -> dark(0.21) + didMoveToWindow hook class terbukti itu buat first frame. Main/music/slider tetap 15%, prefs kosong. Belum device-proven.
