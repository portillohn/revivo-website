// ============================================================
//  Configuración de la web de Revivo.
//  Después de cambiar algo, ejecuta:  python3 site/build.py
//  y sube la carpeta site/public a tu hosting.
// ============================================================
window.REVIVO = {
  // Dirección pública de la web, sin "/" al final. Se usa para Google (canonical, hreflang, sitemap).
  siteUrl: "https://revivomac.com",

  // Quién vende, para las páginas legales (Términos, Privacidad, Reembolsos).
  // Tu nombre completo o el de tu empresa, y el país desde el que vendes (por idioma; si falta uno, se usa "en").
  legalName: "Kevin Portillo",
  legalCountry: { en: "the United States", es: "Estados Unidos" },

  // Enlace de pago del producto en Creem.
  // En Creem configura que, tras pagar, redirija a: https://revivomac.com/thanks.html
  checkoutUrl: "https://www.creem.io/product/prod_4kAgLwT1wFsKYWtFr3K4lq",

  // Enlace DIRECTO al archivo Revivo-x.y.z.dmg. La descarga es gratis (la app se desbloquea con la clave),
  // así que puede ser público: por ejemplo, un "release" de GitHub o tu propio hosting.
  downloadUrl: "https://revivomac.com/dl/Revivo-1.1.1.dmg",

  freeMB: 500,           // lo que limpia la versión gratis (igual que free_mb en product.json)
  macs: 2,               // en cuántos Macs sirve una clave (igual que el límite de activaciones en Creem)

  price: 19.99,          // precio actual
  regularPrice: 29.99,   // precio normal (debe ser real: el que cobrarás después del lanzamiento)
  launchEnds: "2027-01-31", // fecha real en la que termina la oferta de lanzamiento
  currency: "USD",

  supportEmail: "hello@revivomac.com",
  minMacOS: "12",

  // Días de garantía de devolución. Solo ponla si de verdad vas a cumplirla
  // (en Creem se reembolsa desde el panel). 0 = se oculta.
  refundDays: 30,

  // Tu historia real (sale en la sección "Por qué existe Revivo").
  // before/after = GB libres en tu Mac antes y después. Si los dejas vacíos, la sección se oculta.
  founder: { name: "Kevin", before: 62, after: 123 },

  // Reseñas REALES de clientes (con su permiso). Mientras esté vacío se muestra
  // el bloque honesto "Llegaste temprano". Ejemplo de formato:
  // { name: "Ana R.", mac: " · MacBook Air 2017", text: "Lo que dijo, sin editar.", gb: 41 }
  reviews: [],

  // Token de Cloudflare Web Analytics (sin cookies). Vacío = sin analítica.
  // Al rellenarlo hay que cambiar también la política de privacidad (dice "no analytics").
  cfAnalyticsToken: "",
};
