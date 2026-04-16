from flask import Flask, request, jsonify, render_template
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# ─────────────────────────────────────────────
# 1. GENERACIÓN DE CADENAS
# ─────────────────────────────────────────────
def generar_cadenas(alfabeto, max_len):
    resultado = [""]
    for i in range(1, max_len + 1):
        nuevas = []
        # Solo expandir las cadenas de longitud i-1
        anteriores = [c for c in resultado if len(c) == i - 1]
        for cadena in anteriores:
            for simbolo in alfabeto:
                nueva_cadena = cadena + simbolo
                nuevas.append(nueva_cadena)
        resultado.extend(nuevas)
    # Eliminar duplicados manteniendo orden
    final = []
    seen = set()
    for elem in resultado:
        if elem not in seen:
            seen.add(elem)
            final.append(elem)
    return final


# ─────────────────────────────────────────────
# 2. PERTENENCIA
# ─────────────────────────────────────────────
def pertenece(cadena, lenguaje):
    for elemento in lenguaje:
        if elemento == cadena:
            return True
    return False


# ─────────────────────────────────────────────
# 3. UNIÓN DE LENGUAJES
# ─────────────────────────────────────────────
def union(L1, L2):
    resultado = list(L1)
    for elemento in L2:
        if elemento not in resultado:
            resultado.append(elemento)
    return resultado


# ─────────────────────────────────────────────
# 4. CONCATENACIÓN
# ─────────────────────────────────────────────
def concatenacion(L1, L2):
    resultado = []
    for x in L1:
        for y in L2:
            nueva = x + y
            resultado.append(nueva)
    return resultado


# ─────────────────────────────────────────────
# 5. CLAUSURA DE KLEENE (L*)
# ─────────────────────────────────────────────
def kleene_star(L, max_iter):
    resultado = [""]
    actual = [""]
    for i in range(1, max_iter + 1):
        nuevo = []
        for x in actual:
            for y in L:
                cadena = x + y
                nuevo.append(cadena)
        for elemento in nuevo:
            if elemento not in resultado:
                resultado.append(elemento)
        actual = nuevo
    return resultado


# ─────────────────────────────────────────────
# 6. KLEENE PLUS (L⁺)
# ─────────────────────────────────────────────
def kleene_plus(L, max_iter):
    ks = kleene_star(L, max_iter)
    resultado = []
    for elemento in ks:
        if elemento != "":
            resultado.append(elemento)
    return resultado


# ─────────────────────────────────────────────
# 7. CRECIMIENTO DEL LENGUAJE
# ─────────────────────────────────────────────
def analizar_crecimiento(L):
    datos = []
    for i in range(1, 6):
        resultado = kleene_star(L, i)
        datos.append({
            "iteracion": i,
            "cantidad": len(resultado),
            "cadenas": resultado[:30]  # Muestra máx 30 cadenas para no sobrecargar
        })
    return datos


# ─────────────────────────────────────────────
# RUTAS API
# ─────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/generar_cadenas", methods=["POST"])
def api_generar_cadenas():
    data = request.get_json()
    alfabeto = list(data.get("alfabeto", "ab"))
    max_len = int(data.get("max_len", 2))
    if max_len > 5:
        return jsonify({"error": "max_len no puede superar 5 para evitar overflow"}), 400
    resultado = generar_cadenas(alfabeto, max_len)
    return jsonify({"resultado": resultado, "cantidad": len(resultado)})


@app.route("/api/pertenencia", methods=["POST"])
def api_pertenencia():
    data = request.get_json()
    cadena = data.get("cadena", "")
    lenguaje_raw = data.get("lenguaje", "")
    lenguaje = [x.strip() for x in lenguaje_raw.split(",") if x.strip()]
    resultado = pertenece(cadena, lenguaje)
    return jsonify({"pertenece": resultado, "cadena": cadena, "lenguaje": lenguaje})


@app.route("/api/union", methods=["POST"])
def api_union():
    data = request.get_json()
    L1 = [x.strip() for x in data.get("L1", "").split(",") if x.strip()]
    L2 = [x.strip() for x in data.get("L2", "").split(",") if x.strip()]
    resultado = union(L1, L2)
    return jsonify({"resultado": resultado, "L1": L1, "L2": L2})


@app.route("/api/concatenacion", methods=["POST"])
def api_concatenacion():
    data = request.get_json()
    L1 = [x.strip() for x in data.get("L1", "").split(",") if x.strip()]
    L2 = [x.strip() for x in data.get("L2", "").split(",") if x.strip()]
    resultado = concatenacion(L1, L2)
    return jsonify({"resultado": resultado, "L1": L1, "L2": L2})


@app.route("/api/kleene_star", methods=["POST"])
def api_kleene_star():
    data = request.get_json()
    L = [x.strip() for x in data.get("L", "").split(",") if x.strip()]
    max_iter = int(data.get("max_iter", 3))
    if max_iter > 5:
        return jsonify({"error": "max_iter no puede superar 5"}), 400
    resultado = kleene_star(L, max_iter)
    return jsonify({"resultado": resultado, "cantidad": len(resultado)})


@app.route("/api/kleene_plus", methods=["POST"])
def api_kleene_plus():
    data = request.get_json()
    L = [x.strip() for x in data.get("L", "").split(",") if x.strip()]
    max_iter = int(data.get("max_iter", 3))
    if max_iter > 5:
        return jsonify({"error": "max_iter no puede superar 5"}), 400
    resultado = kleene_plus(L, max_iter)
    return jsonify({"resultado": resultado, "cantidad": len(resultado)})


@app.route("/api/crecimiento", methods=["POST"])
def api_crecimiento():
    data = request.get_json()
    L = [x.strip() for x in data.get("L", "").split(",") if x.strip()]
    if not L:
        return jsonify({"error": "El lenguaje no puede estar vacío"}), 400
    datos = analizar_crecimiento(L)
    return jsonify({"datos": datos})


if __name__ == "__main__":
    app.run(debug=True, port=5000)