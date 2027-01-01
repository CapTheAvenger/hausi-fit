# Nur Prueflauf: legt unter /tmp/neu einen kuenstlich neueren Stand der Seiten ab
import hashlib, json, pathlib, shutil
q, z = pathlib.Path(__file__).resolve().parents[2], pathlib.Path("/tmp/neu")
v = json.loads((q / "stand.json").read_text())
for d in v["dateien"]:
    (z / d).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(q / d, z / d)
p = z / "oeko/pakete.js"
t = p.read_text(encoding="utf8")
assert "'Pausentimer'" in t
p.write_text(t.replace("'Pausentimer'", "'NEUERSTAND'"), encoding="utf8")
v["dateien"]["oeko/pakete.js"] = hashlib.sha256(p.read_bytes()).hexdigest()
v["nr"] += 1000000
(z / "stand.json").write_text(json.dumps(v))
