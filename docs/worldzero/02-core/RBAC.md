# WORLDZERO · RBAC

Fase 02 · 19 diciembre 2026 · Base a4c7004

## Alcance de las autorizaciones

|Rol|Ámbito efectivo|
|---|---|
|world_owner, world_admin|Lectura de resumen global, sin disposición de cuentas|
|founder, national_admin|Afiliación nacional, sin poderes sobre cuentas de terceros|
|political_officer|Sin facultades financieras delegadas|
|citizen|Afiliación, consulta propia, transferencia de unidades virtuales de su cuenta ciudadana|
|ai_agent|Ninguna facultad de firma asignada a los agentes de simulación|

El seed no concede administración. Los perfiles heredados obtienen pertenencia nacional, pero los invitados no disponen de sesión firmada. Los roles políticos o comerciales no otorgan poderes implícitos. Si un titular tiene otro cargo conserva únicamente los derechos personales asociados a su propia identidad. Los cambios en roles, fundadores y políticas disparan un evento SQL con actor de base de datos. No hay panel para conceder privilegios ni administración comercial funcional.

Sesión de dos horas y ventana reforzada de cinco minutos desde la firma para operaciones sensibles. Reautenticar cerrando y abriendo sesión. No es segundo factor independiente. Sin confianza en nation_id del cuerpo. La pertenencia y la titularidad se comprueban en servidor. Limitar acceso de operadores al esquema y revisar una segunda aprobación para futuras acciones de autoridad.
