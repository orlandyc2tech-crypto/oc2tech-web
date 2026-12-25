/* Precios de referencia de las piezas que la guía "¿Qué actualizo primero?" no trae.
   Los demás salen de ../actualizar/datos.js (ACT.precios). Al actualizar, revisar los dos archivos.
   Dólares, Estados Unidos, sin impuestos ni envío: [bajo, alto, est]. est = 1: estimado con piezas equivalentes.
   Vistos en Newegg el 24 de diciembre de 2026, salvo:
   - B&H, 24 dic: b850tomahawk, rm650e y el valor bajo de z890iedge (agotada ese día).
   - b580: TweakTown y TechPowerUp, finales de noviembre de 2026.
   - x870etomahawk: la versión PZ, porque la normal estaba agotada.
   - b860tomahawk: vendedor externo; la mayoría de las tiendas ya no la tiene.
   r75700x, i514600k e i714700k también están en ACT.precios con fechas anteriores: aquí manda lo visto el 24 de diciembre.
   flare128d5 queda sin precio a propósito: ese día no apareció a la venta. */
OC2.precios = {
  r75700x: [200, 200], i514600k: [245, 245], i714700k: [391, 391],
  r55600gt: [194, 229], r58600g: [190, 190], r57600x: [169, 169], r57500x3d: [300, 300], r79850x3d: [454, 454], i514400f: [153, 153], u5225: [160, 160],
  b550mpro: [90, 90], b550tuf: [120, 120], b850mrs: [130, 130], b850aorus: [230, 260], b850tomahawk: [230, 230], x870etomahawk: [300, 337, 1],
  b850istrix: [318, 318], b760mp: [127, 127], b860mtuf: [204, 204], b860tomahawk: [370, 370], z890tuf: [280, 280], z890iedge: [280, 601],
  veng32d5: [645, 645],
  b760mayw: [100, 100], b760mprors: [140, 140], b760gplus: [160, 160], b550mp6e: [80, 80], b550mitx: [176, 176],
  rtx5060msi: [500, 500], rx9060xtgb: [760, 760], rtx5060tigb: [830, 830], rtx5070msi: [920, 920], rx9070xtas: [1000, 1000], rtx5070tigb: [1450, 1450],
  pp13m750: [90, 90], a850gls: [110, 110], century850: [80, 80],
  rx7600: [430, 430], b580: [500, 600, 1],
  sn71001t: [161, 161], evoplus1t: [238, 238], sn71002t: [288, 288], s990pro2t: [405, 405], sn81002t: [343, 343], sn81004t: [681, 681],
  x2sn71002t: [288, 288], x2barra4t: [160, 160], x2iron8t: [429, 429],
  q300lv2: [47, 70, 1], montechxr: [70, 70], air903: [65, 69], a3matx: [73, 73], frame4000d: [111, 113], h5flow: [85, 90], lancool217: [120, 125],
  north: [116, 155], h9flow: [110, 170], nr200pv2: [100, 165, 1], terra: [200, 200],
  stock: [0, 0], assassinx: [20, 36, 1], axp90: [59, 70], ps120se: [60, 60], nhd15g2: [160, 160], lf240: [80, 80], lf360: [170, 170, 1], kraken360: [255, 255],
  mwe550: [55, 78, 1], mwe650: [67, 86, 1], rm650e: [105, 105], hx1200i: [296, 296], sf750: [177, 177], sf850: [197, 197], sf1000: [225, 225],
  p12x5: [91, 159], p14x5: [74, 74], nfa12: [35, 35],
  w11home: [130, 134], w11pro: [197, 200], linux: [0, 0],
  m1080: [95, 110], mofi: [200, 324], m1440: [235, 250], m1440oled: [320, 400], m4k: [300, 444], m4koled: [730, 900]
};
