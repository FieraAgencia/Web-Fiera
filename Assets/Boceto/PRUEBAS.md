# Verificacion del prototipo

31/31 comprobaciones correctas en Chromium headless.

Las pruebas se realizaron sobre el HTML independiente renderizado, con carga de
fuentes externas bloqueada y fuente Inter disponible localmente. No equivalen
a una auditoria completa de accesibilidad, rendimiento o compatibilidad.

Anchuras revisadas: 320, 390, 768, 1024, 1440 y 1920 px.

Se revisaron visualmente portada, servicios, equipo, marcas y contacto.
No se detectaron excepciones de JavaScript.

## Comprobaciones automatizadas

- [OK] Six service cards
- [OK] Four placeholder brands
- [OK] Original logos render
- [OK] Inter resolves locally
- [OK] Services expand
- [OK] Service preselected in contact
- [OK] Contact demo opens
- [OK] Contact message includes values
- [OK] No misleading send confirmation
- [OK] Copy action provides status
- [OK] Dialog closes with Escape
- [OK] Correct portfolio opens
- [OK] Focus returns to portfolio card
- [OK] Local photo preview works
- [OK] Motion can be paused
- [OK] Motion can be resumed
- [OK] No horizontal overflow at 320px
- [OK] Hero text fits at 320px
- [OK] No horizontal overflow at 390px
- [OK] Hero text fits at 390px
- [OK] Mobile menu opens
- [OK] Mobile menu closes after navigation
- [OK] No horizontal overflow at 768px
- [OK] Hero text fits at 768px
- [OK] No horizontal overflow at 1024px
- [OK] Hero text fits at 1024px
- [OK] No horizontal overflow at 1920px
- [OK] Hero text fits at 1920px
- [OK] Reduced motion respected
- [OK] Reduced motion content visible
- [OK] No JavaScript exceptions

## Pendiente para produccion

Prueba en dispositivos reales y Safari/Firefox, auditoria de accesibilidad,
validacion de privacidad, conexion y prueba del formulario real, y rendimiento
con las fotos y portfolios definitivos.
