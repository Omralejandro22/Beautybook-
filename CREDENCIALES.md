# Credenciales y Reglas de Validación - BeautyBook

## 🔐 Cuenta Administrador (Exclusiva)

**Correo:** `admin@beautybook.com`
**Contraseña:** `Admin123456!`

⚠️ Estas credenciales son fijas y no se pueden modificar desde el registro de usuarios.

---

## ✅ Reglas de Validación

### Correo Electrónico
- Debe ser un correo válido (formato: usuario@dominio.com)
- No puede ser el correo del administrador
- No puede estar ya registrado

### Contraseña
Debe cumplir con los siguientes requisitos:
- ✓ Mínimo 8 caracteres
- ✓ Al menos 1 letra mayúscula (A-Z)
- ✓ Al menos 1 número (0-9)
- ✓ Al menos 1 carácter especial (!@#$%^&*)

**Ejemplo de contraseña válida:** `Pass123!`, `MyPass456@`, `Secure789$`

---

## 🎯 Funcionalidades

### Cliente
- Registro con correo y contraseña
- Iniciar sesión
- Crear citas
- Ver calendario
- Eliminar citas

### Administrador
- Acceso exclusivo con credenciales fijas
- Funcionalidades de administración
- Ver y gestionar citas del sistema

---

## 💾 Almacenamiento

Los datos se guardan en **localStorage** del navegador:
- `bb_users_v1` - Usuarios registrados
- `bb_user_v1` - Sesión actual
- `bb_appointments_v1` - Citas programadas

---

## 🔄 Cambios Implementados

✅ Eliminado selector de rol
✅ Cambio de "Usuario" a "Correo electrónico"
✅ Validación de correo (formato válido)
✅ Validación de contraseña (fuerte)
✅ Sistema de registro de usuarios
✅ Credenciales exclusivas para administrador
✅ Mensajes de error específicos
