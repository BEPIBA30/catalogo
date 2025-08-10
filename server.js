const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (CSS, JS, imágenes)
app.use(express.static(path.join(__dirname, 'public')));

// Datos de ejemplo para el catálogo de joyería
let productos = [
  {
    id: 1,
    nombre: "Anillo de Compromiso Diamante",
    categoria: "anillos",
    precio: 2500000,
    descripcion: "Elegante anillo de oro blanco 18k con diamante central de 1 quilate",
    imagen: "/images/anillo-diamante.jpg",
    stock: 5,
    material: "Oro blanco 18k",
    piedras: "Diamante 1ct",
    destacado: true
  },
  {
    id: 2,
    nombre: "Collar Perlas Cultivadas",
    categoria: "collares",
    precio: 850000,
    descripcion: "Hermoso collar de perlas cultivadas con cierre de oro",
    imagen: "/images/collar-perlas.jpg",
    stock: 8,
    material: "Perlas cultivadas, oro 14k",
    piedras: "Perlas",
    destacado: true
  },
  {
    id: 3,
    nombre: "Aretes Esmeraldas",
    categoria: "aretes",
    precio: 1200000,
    descripcion: "Aretes de oro amarillo con esmeraldas colombianas",
    imagen: "/images/aretes-esmeraldas.jpg",
    stock: 3,
    material: "Oro amarillo 18k",
    piedras: "Esmeraldas colombianas",
    destacado: false
  }
];

// Rutas de la API

// Obtener todos los productos
app.get('/api/productos', (req, res) => {
  try {
    const { categoria, destacado } = req.query;
    let productosFiltrados = [...productos];

    if (categoria) {
      productosFiltrados = productosFiltrados.filter(p => p.categoria === categoria);
    }

    if (destacado === 'true') {
      productosFiltrados = productosFiltrados.filter(p => p.destacado === true);
    }

    res.json({
      success: true,
      data: productosFiltrados,
      total: productosFiltrados.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al obtener productos'
    });
  }
});

// Obtener producto por ID
app.get('/api/productos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const producto = productos.find(p => p.id === id);

    if (!producto) {
      return res.status(404).json({
        success: false,
        error: 'Producto no encontrado'
      });
    }

    res.json({
      success: true,
      data: producto
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al obtener el producto'
    });
  }
});

// Agregar nuevo producto
app.post('/api/productos', (req, res) => {
  try {
    const nuevoProducto = {
      id: productos.length + 1,
      ...req.body,
      destacado: req.body.destacado || false
    };

    productos.push(nuevoProducto);

    res.status(201).json({
      success: true,
      data: nuevoProducto,
      message: 'Producto agregado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al agregar el producto'
    });
  }
});

// Actualizar producto
app.put('/api/productos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const index = productos.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Producto no encontrado'
      });
    }

    productos[index] = { ...productos[index], ...req.body };

    res.json({
      success: true,
      data: productos[index],
      message: 'Producto actualizado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el producto'
    });
  }
});

// Eliminar producto
app.delete('/api/productos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const index = productos.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Producto no encontrado'
      });
    }

    productos.splice(index, 1);

    res.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el producto'
    });
  }
});

// Obtener categorías disponibles
app.get('/api/categorias', (req, res) => {
  try {
    const categorias = [...new Set(productos.map(p => p.categoria))];
    res.json({
      success: true,
      data: categorias
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al obtener categorías'
    });
  }
});

// Ruta para la página principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Ruta para el panel de administración
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Manejo de errores 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada'
  });
});

// Manejo global de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor'
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor ROEL Joyería ejecutándose en puerto ${PORT}`);
  console.log(`🌐 Accede en: http://localhost:${PORT}`);
  console.log(`📊 API disponible en: http://localhost:${PORT}/api/productos`);
});