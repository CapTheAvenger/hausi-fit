# Beispieldaten fuer den Prueflauf: @0 = heute, @-1 = gestern
import re, base64, datetime, pathlib
t = datetime.date.today()
s = (pathlib.Path(__file__).parent / "demo.json").read_text()
print(base64.b64encode(re.sub(r"@(-?\d+)", lambda m: str(t + datetime.timedelta(int(m[1]))), s).encode()).decode())
