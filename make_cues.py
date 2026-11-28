# make_cues.py -> src/cues.json  (SATU-SATUNYA sumber timing: komposisi + audio)
import json

FPS = 30
GAP = 0.25
LEAD = 0.10

# durasi VO final (sudah trim + atempo 1.12), diukur dari vo/f*.wav
VO_DUR = [4.466, 7.792, 31.517, 10.542, 5.272]
VO_TXT = [
    "Lo buka laptop, dan semua file lo tiba-tiba terkunci. Nggak bisa dibuka satu pun.",
    "Itu namanya ransomware. Program jahat yang nyusup ke perangkat lo, lalu ngunci file lo pake enkripsi, dan minta tebusan buat ngebukanya.",
    "Cara kerjanya gini. Satu, dia masuk, biasanya lewat email palsu atau file unduhan yang keliatan biasa aja. Dua, begitu jalan, dia kerja diam-diam di belakang layar. Tiga, dia nyari file berharga, foto, dokumen, database, lalu nguncinya satu per satu pake kunci acak yang rumit. File aslinya dihapus. Yang tersisa cuma file acak yang nggak bisa dibaca. Empat, muncul catatan tebusan: bayar sekian, atau file lo hilang selamanya.",
    "Masalahnya, kuncinya cuma dipegang penyerang. Bayar pun nggak ada jaminan file lo balik. Jadi intinya, yang ngunci file lo itu matematika, dan kuncinya bukan di tangan lo.",
    "Follow seri DIBEDAH. Episode berikutnya, kita bedah isi dalemnya file APK.",
]

vo = []
t = LEAD
for i, d in enumerate(VO_DUR):
    vo.append(dict(file=f"f{i+1}.wav", start=round(t, 3), dur=d))
    t += d + GAP
VO_END = t - GAP
DUR = round(VO_END + 0.35, 2)  # 60.94

# batas adegan = awal segmen VO (adegan 1 mulai 0)
bounds = [round(v["start"], 2) for v in vo[1:]]  # [4.82, 12.86, 44.63, 55.42]

# langkah di adegan 3 (proporsional jumlah kata narasi s3: 67 kata)
s3 = vo[2]["start"]
step_frac = [3 / 67, 17 / 67, 26 / 67, 56 / 67]  # akhir intro, langkah1, langkah2, langkah3
steps = [round(s3 + f * VO_DUR[2], 2) for f in step_frac]  # [14.27, 20.86, 25.09, 39.20]
ev = dict(
    lock_start=0.70,          # file mulai terkunci satu per satu (adegan 1)
    title_in=bounds[0] + 0.15,
    step1=steps[0], step2=steps[1], step3=steps[2], step4=steps[3],
    click=steps[1] - 1.15,    # kursor klik lampiran email
    note_slam=steps[3] + 0.12,
    key_in=bounds[2] + 0.30,
    bayar_q=bounds[2] + 4.60,
    inti=bounds[2] + 7.40,
    logo_in=bounds[3] + 0.25,
    final=DUR - 0.75,
)

sfx = []
sfx += [dict(t=0.0, type="impact", gain=0.85)]
sfx += [dict(t=ev["lock_start"] + i * 0.28, type="lock", gain=0.5) for i in range(6)]
sfx += [dict(t=ev["title_in"], type="glitch", d=0.45, gain=0.8)]
sfx += [dict(t=b - 0.30, type="whoosh", d=0.5, gain=0.8) for b in bounds]
sfx += [dict(t=b, type="thud", gain=0.4) for b in bounds]
for st in steps:
    sfx += [dict(t=st, type="pop", gain=0.7)]
sfx += [dict(t=ev["click"], type="pop", gain=0.9)]
sfx += [dict(t=ev["step3"], type="ticks", d=2.2, step=0.09, gain=0.5)]
sfx += [dict(t=ev["step3"] + i * 0.55, type="lock", gain=0.45) for i in range(12)]
sfx += [dict(t=ev["note_slam"] - 0.85, type="riser", d=0.85, gain=0.7)]
sfx += [dict(t=ev["note_slam"], type="impact", gain=0.95), dict(t=ev["note_slam"], type="bell", f=196, gain=0.6)]
sfx += [dict(t=ev["key_in"], type="whoosh", d=0.6, gain=0.6)]
sfx += [dict(t=ev["bayar_q"], type="thud", gain=0.8), dict(t=ev["bayar_q"], type="bell", f=392, gain=0.4)]
sfx += [dict(t=ev["logo_in"], type="sparkle", gain=0.7)]
sfx += [dict(t=ev["final"], type="sparkle", gain=0.6)]

music = dict(
    bpm=100,
    bars=["Am", "F", "Dm", "E", "Am", "F", "Dm", "E", "Am", "F", "Dm", "E",
          "Am", "F", "Dm", "E", "Am", "F", "Dm", "E", "Am", "F", "Dm", "E", "Am", "Am"],
    breaks=[[bounds[2], bounds[2] + 1.8]],
    build=[ev["note_slam"] - 2.4, ev["note_slam"] - 0.85],
    final=ev["final"], arp_from=2.0, hat_from=1.2, clap_from=4.8,
    final_chord="Am",
)

# caption: frasa per segmen, timing proporsional jumlah kata
PHRASES = [
    ["Lo buka laptop,", "dan semua file lo tiba-tiba terkunci.", "Nggak bisa dibuka satu pun."],
    ["Itu namanya ransomware.", "Program jahat yang nyusup ke perangkat lo,", "lalu ngunci file lo pake enkripsi,", "dan minta tebusan buat ngebukanya."],
    ["Cara kerjanya gini.", "Satu, dia masuk, biasanya lewat email palsu", "atau file unduhan yang keliatan biasa aja.", "Dua, begitu jalan,", "dia kerja diam-diam di belakang layar.", "Tiga, dia nyari file berharga,", "foto, dokumen, database,", "lalu nguncinya satu per satu", "pake kunci acak yang rumit.", "File aslinya dihapus.", "Yang tersisa cuma file acak", "yang nggak bisa dibaca.", "Empat, muncul catatan tebusan:", "bayar sekian, atau file lo hilang selamanya."],
    ["Masalahnya, kuncinya cuma dipegang penyerang.", "Bayar pun nggak ada jaminan file lo balik.", "Jadi intinya, yang ngunci file lo itu matematika,", "dan kuncinya bukan di tangan lo."],
    ["Follow seri DIBEDAH.", "Episode berikutnya,", "kita bedah isi dalemnya file APK."],
]
captions = []
for v, phs in zip(vo, PHRASES):
    total_words = sum(len(p.split()) for p in phs)
    ct = v["start"]
    for p in phs:
        d = v["dur"] * len(p.split()) / total_words
        captions.append(dict(start=round(ct, 2), end=round(ct + d, 2), text=p))
        ct += d

out = dict(fps=FPS, dur=DUR, vo=vo, bounds=bounds, steps=steps, ev=ev,
           sfx=sfx, music=music, captions=captions)
json.dump(out, open("src/cues.json", "w"), indent=1)
print("cues ok: dur", DUR, "| bounds", bounds, "| steps", steps, "| captions", len(captions))
