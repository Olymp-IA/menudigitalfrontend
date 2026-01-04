# MenuDigital - Flujo del Sistema

## Diagrama de Flujo Principal

```mermaid
flowchart TD
    subgraph SETUP["⚙️ CONFIGURACIÓN INICIAL"]
        S1[Admin configura restaurante]
        S2[Define cantidad de mesas]
        S3[Crea usuarios Garzón/Cocina]
        S4[Asigna mesas a garzones]
    end
    
    S1 --> S2 --> S3 --> S4

    subgraph CLIENT["👤 CLIENTE"]
        C1["📱 Escanea QR/NFC de mesa"]
        C2["📋 Ve menú digital con galería"]
        C3["🛒 Selecciona platos"]
        C4["✅ Confirma pedido"]
        C5["💳 Solicita cuenta"]
    end
    
    subgraph WAITER["🧑‍🍳 GARZÓN (PWA)"]
        W1["🔔 Recibe notificación de pedido"]
        W2["👁️ Revisa pedido del cliente"]
        W3["✓ Valida pedido"]
        W4["❌ Rechaza pedido"]
        W5["🧾 Recibe aviso de cuenta"]
        W6["💳 Lleva cuenta + TPV"]
    end
    
    subgraph KITCHEN["🔥 COCINA"]
        K1["📥 Recibe pedido validado"]
        K2["👨‍🍳 Prepara pedido"]
        K3["✅ Marca como listo"]
    end
    
    subgraph ADMIN["👔 ADMINISTRADOR"]
        A1["📊 Dashboard general"]
        A2["🔔 Recibe solicitud de cuenta"]
        A3["📢 Notifica al garzón"]
        A4["📈 Reportes y estadísticas"]
    end

    C1 --> C2 --> C3 --> C4 --> W1
    W1 --> W2
    W2 --> W3
    W2 --> W4
    W3 --> K1 --> K2 --> K3
    W4 --> C2
    
    C5 --> A2 --> A3 --> W5 --> W6
    
    K3 -.->|"Notifica"| W5
```

## Diagrama de Estados del Pedido

```mermaid
stateDiagram-v2
    [*] --> Pendiente: Cliente confirma pedido
    Pendiente --> Validado: Garzón aprueba
    Pendiente --> Rechazado: Garzón rechaza
    Rechazado --> Pendiente: Cliente modifica
    Validado --> EnPreparacion: Cocina recibe
    EnPreparacion --> Listo: Cocina termina
    Listo --> Entregado: Garzón entrega
    Entregado --> [*]
```

## Roles y Permisos

```mermaid
graph LR
    subgraph ADMIN["👔 Administrador"]
        A1[Gestionar mesas]
        A2[Crear usuarios]
        A3[Asignar mesas]
        A4[Ver reportes]
        A5[Gestionar menú]
        A6[Procesar cuentas]
    end
    
    subgraph WAITER["🧑‍🍳 Garzón"]
        W1[Ver mesas asignadas]
        W2[Validar pedidos]
        W3[Ver estado cocina]
        W4[Gestionar cuentas]
    end
    
    subgraph KITCHEN["🔥 Cocina"]
        K1[Ver pedidos pendientes]
        K2[Actualizar estado]
        K3[Marcar completados]
    end
    
    subgraph CLIENT["👤 Cliente"]
        C1[Ver menú]
        C2[Hacer pedido]
        C3[Pedir cuenta]
        C4[Ver estado pedido]
    end
```

## Arquitectura de la Aplicación

```mermaid
graph TB
    subgraph FRONTEND["🖥️ Frontend - Next.js PWA"]
        F1[Landing Page]
        F2[Cliente - Menú Digital]
        F3[Garzón - Dashboard PWA]
        F4[Cocina - Panel de Pedidos]
        F5[Admin - Panel de Control]
    end
    
    subgraph BACKEND["⚡ Backend - API"]
        B1[Auth Service]
        B2[Orders Service]
        B3[Menu Service]
        B4[Tables Service]
        B5[WebSocket - Real-time]
    end
    
    subgraph DATA["💾 Datos"]
        D1[(Base de Datos)]
        D2[Imágenes - Platos]
    end
    
    F1 & F2 & F3 & F4 & F5 --> B1 & B2 & B3 & B4 & B5
    B1 & B2 & B3 & B4 --> D1
    B3 --> D2
```
