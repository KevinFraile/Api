// 1. Importar las librerías
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

// 2. Configuración de la conexión a la base de datos
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'root', // Tu contraseña
    database: 'biblioteca',
    port: 3306 // Tu puerto
};

// 3. Crear una instancia de la aplicación Express
const app = express();

// 4. Definir el puerto
const port = 3001;
let pool;

// 5. Crear el pool de conexiones
try {
    pool = mysql.createPool(dbConfig);
    console.log('Pool de conexiones de MySQL creado exitosamente');
} catch (err) {
    console.error('Error al crear el pool de MySQL:', err);
    process.exit(1);
}

// 6. Middlewares
app.use(cors()); // Permite solicitudes de origen cruzado
app.use(express.json()); // Permite a Express entender JSON en el body de las peticiones

// 7. Ruta raíz
app.get('/', (req, res) => {
  res.send('API de la Biblioteca funcionando. Visita /<nombre_tabla> para ver los datos.');
});

// ===============================================
// === 1. CRUD COMPLETO: AUTORES (AUTOR)
// ===============================================

// CREATE - POST /autores
app.post('/autores', async (req, res) => {
    const { Apellido_Autor, Nombre_Autor } = req.body;
    if (!Apellido_Autor || !Nombre_Autor) {
        return res.status(400).send('Apellido_Autor y Nombre_Autor son requeridos');
    }
    try {
        const [result] = await pool.query(
            'INSERT INTO autor (Apellido_Autor, Nombre_Autor) VALUES (?, ?)',
            [Apellido_Autor, Nombre_Autor]
        );
        res.status(201).json({ Id_Autor: result.insertId, Apellido_Autor, Nombre_Autor });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al crear el autor');
    }
});

// READ ALL - GET /autores
app.get('/autores', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM autor');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener autores');
    }
});

// READ ONE - GET /autores/:id
app.get('/autores/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM autor WHERE Id_Autor = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).send('Autor no encontrado');
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener el autor');
    }
});

// UPDATE - PUT /autores/:id
app.put('/autores/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { Apellido_Autor, Nombre_Autor } = req.body;
        const [result] = await pool.query(
            'UPDATE autor SET Apellido_Autor = ?, Nombre_Autor = ? WHERE Id_Autor = ?',
            [Apellido_Autor, Nombre_Autor, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).send('Autor no encontrado');
        }
        res.json({ Id_Autor: id, Apellido_Autor, Nombre_Autor });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al actualizar el autor');
    }
});

// DELETE - DELETE /autores/:id
app.delete('/autores/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM autor WHERE Id_Autor = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Autor no encontrado');
        }
        res.status(204).send(); // 204 No Content (Éxito sin cuerpo de respuesta)
    } catch (err) {
        console.error(err);
        // Manejo de error de clave foránea
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).send('No se puede eliminar el autor porque está asociado a uno o más libros.');
        }
        res.status(500).send('Error al eliminar el autor');
    }
});

// ===============================================
// === 2. CRUD COMPLETO: EDITORIALES (EDITORIAL)
// ===============================================

// CREATE - POST /editoriales
app.post('/editoriales', async (req, res) => {
    const { Nombre_Editorial } = req.body;
    if (!Nombre_Editorial) {
        return res.status(400).send('Nombre_Editorial es requerido');
    }
    try {
        const [result] = await pool.query(
            'INSERT INTO editorial (Nombre_Editorial) VALUES (?)',
            [Nombre_Editorial]
        );
        res.status(201).json({ Id_Editorial: result.insertId, Nombre_Editorial });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al crear la editorial');
    }
});

// READ ALL - GET /editoriales
app.get('/editoriales', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM editorial');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener editoriales');
    }
});

// READ ONE - GET /editoriales/:id
app.get('/editoriales/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM editorial WHERE Id_Editorial = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).send('Editorial no encontrada');
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener la editorial');
    }
});

// UPDATE - PUT /editoriales/:id
app.put('/editoriales/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { Nombre_Editorial } = req.body;
        const [result] = await pool.query(
            'UPDATE editorial SET Nombre_Editorial = ? WHERE Id_Editorial = ?',
            [Nombre_Editorial, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).send('Editorial no encontrada');
        }
        res.json({ Id_Editorial: id, Nombre_Editorial });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al actualizar la editorial');
    }
});

// DELETE - DELETE /editoriales/:id
app.delete('/editoriales/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM editorial WHERE Id_Editorial = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Editorial no encontrada');
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).send('No se puede eliminar la editorial porque está asociada a uno o más libros.');
        }
        res.status(500).send('Error al eliminar la editorial');
    }
});

// ===============================================
// === 3. CRUD COMPLETO: CATEGORÍAS (CATEGORIA)
// ===============================================

// CREATE - POST /categorias
app.post('/categorias', async (req, res) => {
    const { Nombre_Categoria } = req.body;
    // ... (resto del código igual al de editoriales, cambiando el nombre de la tabla y columna)
    try {
        const [result] = await pool.query('INSERT INTO categoria (Nombre_Categoria) VALUES (?)', [Nombre_Categoria]);
        res.status(201).json({ Id_Categoria: result.insertId, Nombre_Categoria });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al crear la categoría');
    }
});

// READ ALL - GET /categorias
app.get('/categorias', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM categoria');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener categorías');
    }
});

// READ ONE - GET /categorias/:id
app.get('/categorias/:id', async (req, res) => {
    // ... (código idéntico a /editoriales/:id, cambiando tabla y Id)
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM categoria WHERE Id_Categoria = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).send('Categoría no encontrada');
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener la categoría');
    }
});

// UPDATE - PUT /categorias/:id
app.put('/categorias/:id', async (req, res) => {
    // ... (código idéntico a /editoriales/:id, cambiando tabla y Id)
    try {
        const { id } = req.params;
        const { Nombre_Categoria } = req.body;
        const [result] = await pool.query('UPDATE categoria SET Nombre_Categoria = ? WHERE Id_Categoria = ?', [Nombre_Categoria, id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Categoría no encontrada');
        }
        res.json({ Id_Categoria: id, Nombre_Categoria });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al actualizar la categoría');
    }
});

// DELETE - DELETE /categorias/:id
app.delete('/categorias/:id', async (req, res) => {
    // ... (código idéntico a /editoriales/:id, cambiando tabla y Id)
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM categoria WHERE Id_Categoria = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Categoría no encontrada');
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).send('No se puede eliminar la categoría porque está asociada a uno o más libros.');
        }
        res.status(500).send('Error al eliminar la categoría');
    }
});


// ===============================================
// === 4. CRUD COMPLETO: GÉNEROS (GENERO)
// ===============================================
// (El patrón es idéntico al de Categorías y Editoriales)

// CREATE - POST /generos
app.post('/generos', async (req, res) => {
    const { Nombre_Genero } = req.body;
    try {
        const [result] = await pool.query('INSERT INTO genero (Nombre_Genero) VALUES (?)', [Nombre_Genero]);
        res.status(201).json({ Id_Genero: result.insertId, Nombre_Genero });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al crear el género');
    }
});

// READ ALL - GET /generos
app.get('/generos', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM genero');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener géneros');
    }
});

// READ ONE - GET /generos/:id
app.get('/generos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM genero WHERE Id_Genero = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).send('Género no encontrado');
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener el género');
    }
});

// UPDATE - PUT /generos/:id
app.put('/generos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { Nombre_Genero } = req.body;
        const [result] = await pool.query('UPDATE genero SET Nombre_Genero = ? WHERE Id_Genero = ?', [Nombre_Genero, id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Género no encontrado');
        }
        res.json({ Id_Genero: id, Nombre_Genero });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al actualizar el género');
    }
});

// DELETE - DELETE /generos/:id
app.delete('/generos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM genero WHERE Id_Genero = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Género no encontrado');
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
         if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).send('No se puede eliminar el género porque está asociado a uno o más libros.');
        }
        res.status(500).send('Error al eliminar el género');
    }
});

// ===============================================
// === 5. CRUD COMPLETO: USUARIOS (USUARIO)
// ===============================================

// CREATE - POST /usuarios
app.post('/usuarios', async (req, res) => {
    // Extraemos todos los campos del body
    const { 
        Prim_Nom_Usuario, Seg_Nom_Usuario, Prim_Apelli_Usuario, Seg_Apelli_Usuario, 
        Id_Tipo_Doc_Usuario, Doc_Usuario, Direc_Usuario, Tel_Usuario, 
        Correo_Usuario, Fecha_Nac_Usuario, Fecha_Reg_Usuario 
    } = req.body;
    
    // Simple validación (puedes hacerla más robusta)
    if (!Prim_Nom_Usuario || !Prim_Apelli_Usuario || !Doc_Usuario || !Correo_Usuario) {
        return res.status(400).send('Nombre, Apellido, Documento y Correo son requeridos');
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO usuario (Prim_Nom_Usuario, Seg_Nom_Usuario, Prim_Apelli_Usuario, Seg_Apelli_Usuario, Id_Tipo_Doc_Usuario, Doc_Usuario, Direc_Usuario, Tel_Usuario, Correo_Usuario, Fecha_Nac_Usuario, Fecha_Reg_Usuario) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [Prim_Nom_Usuario, Seg_Nom_Usuario, Prim_Apelli_Usuario, Seg_Apelli_Usuario, Id_Tipo_Doc_Usuario, Doc_Usuario, Direc_Usuario, Tel_Usuario, Correo_Usuario, Fecha_Nac_Usuario, Fecha_Reg_Usuario || new Date()] // Fecha de Registro por defecto
        );
        res.status(201).json({ Id_Usuario: result.insertId, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al crear el usuario');
    }
});

// READ ALL - GET /usuarios
app.get('/usuarios', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM usuario');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener usuarios');
    }
});

// READ ONE - GET /usuarios/:id
app.get('/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM usuario WHERE Id_Usuario = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).send('Usuario no encontrado');
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener el usuario');
    }
});

// UPDATE - PUT /usuarios/:id
app.put('/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            Prim_Nom_Usuario, Seg_Nom_Usuario, Prim_Apelli_Usuario, Seg_Apelli_Usuario, 
            Id_Tipo_Doc_Usuario, Doc_Usuario, Direc_Usuario, Tel_Usuario, 
            Correo_Usuario, Fecha_Nac_Usuario 
        } = req.body; // No actualizamos Fecha_Reg_Usuario

        const [result] = await pool.query(
            `UPDATE usuario SET 
             Prim_Nom_Usuario = ?, Seg_Nom_Usuario = ?, Prim_Apelli_Usuario = ?, Seg_Apelli_Usuario = ?, 
             Id_Tipo_Doc_Usuario = ?, Doc_Usuario = ?, Direc_Usuario = ?, Tel_Usuario = ?, 
             Correo_Usuario = ?, Fecha_Nac_Usuario = ?
             WHERE Id_Usuario = ?`,
            [Prim_Nom_Usuario, Seg_Nom_Usuario, Prim_Apelli_Usuario, Seg_Apelli_Usuario, Id_Tipo_Doc_Usuario, Doc_Usuario, Direc_Usuario, Tel_Usuario, Correo_Usuario, Fecha_Nac_Usuario, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).send('Usuario no encontrado');
        }
        res.json({ Id_Usuario: id, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al actualizar el usuario');
    }
});

// DELETE - DELETE /usuarios/:id
app.delete('/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM usuario WHERE Id_Usuario = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Usuario no encontrado');
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).send('No se puede eliminar el usuario porque tiene préstamos asociados.');
        }
        res.status(500).send('Error al eliminar el usuario');
    }
});

// ===============================================
// === 6. CRUD COMPLETO: LIBROS (LIBRO)
// ===============================================

// CREATE - POST /libros
app.post('/libros', async (req, res) => {
    const { 
        Nombre_Libro, Id_Genero_Libro, Id_Categoria_Libro, Id_Editorial_Libro, 
        Disponibilidad_Libro, Ano_Publicacion_Libro, Id_Autor // Campo extra para la tabla de unión
    } = req.body;

    if (!Nombre_Libro || !Id_Genero_Libro || !Id_Categoria_Libro || !Id_Editorial_Libro || !Id_Autor) {
        return res.status(400).send('Nombre, Género, Categoría, Editorial y Autor son requeridos');
    }

    let connection;
    try {
        // Para insertar en dos tablas (libro y libro_autor), usamos una transacción
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // 1. Insertar en la tabla 'libro'
        const [libroResult] = await connection.query(
            `INSERT INTO libro (Nombre_Libro, Id_Genero_Libro, Id_Categoria_Libro, Id_Editorial_Libro, Disponibilidad_Libro, Ano_Publicacion_Libro) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [Nombre_Libro, Id_Genero_Libro, Id_Categoria_Libro, Id_Editorial_Libro, Disponibilidad_Libro || 1, Ano_Publicacion_Libro]
        );
        
        const nuevoLibroId = libroResult.insertId;

        // 2. Insertar en la tabla 'libro_autor'
        await connection.query(
            'INSERT INTO libro_autor (Id_Libro, Id_Autor) VALUES (?, ?)',
            [nuevoLibroId, Id_Autor]
        );

        // 3. Confirmar la transacción
        await connection.commit();
        
        res.status(201).json({ Id_Libro: nuevoLibroId, ...req.body });

    } catch (err) {
        // 4. Si algo falla, hacer rollback
        if (connection) await connection.rollback();
        console.error(err);
        res.status(500).send('Error al crear el libro');
    } finally {
        // 5. Siempre liberar la conexión
        if (connection) connection.release();
    }
});

// READ ALL - GET /libros
app.get('/libros', async (req, res) => {
    try {
        // Esta consulta es más compleja para traer toda la información
        const [rows] = await pool.query(
            `SELECT 
                l.Id_Libro, l.Nombre_Libro, l.Ano_Publicacion_Libro, l.Disponibilidad_Libro,
                a.Nombre_Autor, a.Apellido_Autor,
                g.Nombre_Genero,
                c.Nombre_Categoria,
                e.Nombre_Editorial
             FROM libro l
             JOIN libro_autor la ON l.Id_Libro = la.Id_Libro
             JOIN autor a ON la.Id_Autor = a.Id_Autor
             JOIN genero g ON l.Id_Genero_Libro = g.Id_Genero
             JOIN categoria c ON l.Id_Categoria_Libro = c.Id_Categoria
             JOIN editorial e ON l.Id_Editorial_Libro = e.Id_Editorial`
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener libros');
    }
});

// READ ONE - GET /libros/:id
app.get('/libros/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(
            `SELECT 
                l.*, 
                a.Id_Autor, a.Nombre_Autor, a.Apellido_Autor,
                g.Nombre_Genero,
                c.Nombre_Categoria,
                e.Nombre_Editorial
             FROM libro l
             LEFT JOIN libro_autor la ON l.Id_Libro = la.Id_Libro
             LEFT JOIN autor a ON la.Id_Autor = a.Id_Autor
             LEFT JOIN genero g ON l.Id_Genero_Libro = g.Id_Genero
             LEFT JOIN categoria c ON l.Id_Categoria_Libro = c.Id_Categoria
             LEFT JOIN editorial e ON l.Id_Editorial_Libro = e.Id_Editorial
             WHERE l.Id_Libro = ?`,
            [id]
        );
        if (rows.length === 0) {
            return res.status(404).send('Libro no encontrado');
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener el libro');
    }
});

// UPDATE - PUT /libros/:id
app.put('/libros/:id', async (req, res) => {
    const { id } = req.params;
    const { 
        Nombre_Libro, Id_Genero_Libro, Id_Categoria_Libro, Id_Editorial_Libro, 
        Disponibilidad_Libro, Ano_Publicacion_Libro, Id_Autor 
    } = req.body;

    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // 1. Actualizar la tabla 'libro'
        const [libroResult] = await connection.query(
            `UPDATE libro SET 
             Nombre_Libro = ?, Id_Genero_Libro = ?, Id_Categoria_Libro = ?, 
             Id_Editorial_Libro = ?, Disponibilidad_Libro = ?, Ano_Publicacion_Libro = ?
             WHERE Id_Libro = ?`,
            [Nombre_Libro, Id_Genero_Libro, Id_Categoria_Libro, Id_Editorial_Libro, Disponibilidad_Libro, Ano_Publicacion_Libro, id]
        );

        if (libroResult.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).send('Libro no encontrado');
        }

        // 2. Actualizar la tabla 'libro_autor' (asumiendo un solo autor por simpleza)
        if (Id_Autor) {
            await connection.query(
                'UPDATE libro_autor SET Id_Autor = ? WHERE Id_Libro = ?',
                [Id_Autor, id]
            );
        }

        await connection.commit();
        res.json({ Id_Libro: id, ...req.body });

    } catch (err) {
        if (connection) await connection.rollback();
        console.error(err);
        res.status(500).send('Error al actualizar el libro');
    } finally {
        if (connection) connection.release();
    }
});

// DELETE - DELETE /libros/:id
app.delete('/libros/:id', async (req, res) => {
    const { id } = req.params;
    let connection;
    try {
        // Borrar de dos tablas requiere una transacción
        connection = await pool.getConnection();
        await connection.beginTransaction();

        // 1. Borrar de 'libro_autor'
        await connection.query('DELETE FROM libro_autor WHERE Id_Libro = ?', [id]);
        
        // 2. Borrar de 'prestamo' (si hay préstamos)
        await connection.query('DELETE FROM prestamo WHERE Id_Libro = ?', [id]);

        // 3. Borrar de 'libro'
        const [libroResult] = await connection.query('DELETE FROM libro WHERE Id_Libro = ?', [id]);

        if (libroResult.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).send('Libro no encontrado');
        }

        await connection.commit();
        res.status(204).send();

    } catch (err) {
        if (connection) await connection.rollback();
        console.error(err);
         if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).send('No se puede eliminar el libro, revise sus dependencias (puede tener préstamos activos).');
        }
        res.status(500).send('Error al eliminar el libro');
    } finally {
        if (connection) connection.release();
    }
});


// ===============================================
// === 7. CRUD COMPLETO: PRÉSTAMOS (PRESTAMO)
// ===============================================

// CREATE - POST /prestamos
app.post('/prestamos', async (req, res) => {
    const { 
        Fecha_Prestamo, Fecha_Entrega_Prestamo, 
        Id_Usuario, Id_Biblio, Id_Libro 
    } = req.body;

    if (!Fecha_Prestamo || !Fecha_Entrega_Prestamo || !Id_Usuario || !Id_Libro) {
        return res.status(400).send('Fechas, Usuario y Libro son requeridos');
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO prestamo (Fecha_Prestamo, Fecha_Entrega_Prestamo, Fecha_Devolucion, Id_Usuario, Id_Biblio, Id_Libro) 
             VALUES (?, ?, NULL, ?, ?, ?)`, // Fecha_Devolucion es NULL al crear
            [Fecha_Prestamo, Fecha_Entrega_Prestamo, Id_Usuario, Id_Biblio, Id_Libro]
        );
        res.status(201).json({ Id_Prestamo: result.insertId, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al registrar el préstamo');
    }
});

// READ ALL - GET /prestamos
app.get('/prestamos', async (req, res) => {
    try {
        // Unir con tablas de usuario y libro para más contexto
        const [rows] = await pool.query(
            `SELECT 
                p.Id_Prestamo, p.Fecha_Prestamo, p.Fecha_Entrega_Prestamo, p.Fecha_Devolucion,
                u.Prim_Nom_Usuario, u.Prim_Apelli_Usuario,
                l.Nombre_Libro,
                b.Prim_Nom_Biblio
             FROM prestamo p
             JOIN usuario u ON p.Id_Usuario = u.Id_Usuario
             JOIN libro l ON p.Id_Libro = l.Id_Libro
             JOIN bibliotecario b ON p.Id_Biblio = b.Id_Biblio`
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener préstamos');
    }
});

// READ ONE - GET /prestamos/:id
app.get('/prestamos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM prestamo WHERE Id_Prestamo = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).send('Préstamo no encontrado');
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al obtener el préstamo');
    }
});

// UPDATE - PUT /prestamos/:id
app.put('/prestamos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // El UPDATE más común es para registrar la devolución
        const { Fecha_Devolucion } = req.body; 

        if (!Fecha_Devolucion) {
            // Si quieres permitir actualizar todo, añade más campos aquí
             return res.status(400).send('Fecha_Devolucion es requerida para actualizar');
        }

        const [result] = await pool.query(
            'UPDATE prestamo SET Fecha_Devolucion = ? WHERE Id_Prestamo = ?',
            [Fecha_Devolucion, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).send('Préstamo no encontrado');
        }
        res.json({ message: 'Préstamo actualizado (devuelto)' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al actualizar el préstamo');
    }
});

// DELETE - DELETE /prestamos/:id
app.delete('/prestamos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM prestamo WHERE Id_Prestamo = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Préstamo no encontrado');
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).send('Error al eliminar el préstamo');
    }
});
// ===================================================
// === ENDPOINTS DE CONSULTAS (PARA EL DASHBOARD) ===
// ===================================================

// CONSULTA 1: Estadísticas del Dashboard (6 consultas en 1)
app.get('/consultas/dashboard-stats', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        
        // Ejecutamos todas las consultas de conteo en paralelo
        const [
            [librosRes], 
            [usuariosRes], 
            [autoresRes], 
            [activosRes], 
            [vencidosRes], 
            [disponiblesRes]
        ] = await Promise.all([
            connection.query('SELECT COUNT(*) as total FROM libro'),
            connection.query('SELECT COUNT(*) as total FROM usuario'),
            connection.query('SELECT COUNT(*) as total FROM autor'),
            connection.query('SELECT COUNT(*) as total FROM prestamo WHERE Fecha_Devolucion IS NULL'),
            connection.query('SELECT COUNT(*) as total FROM prestamo WHERE Fecha_Devolucion IS NULL AND Fecha_Entrega_Prestamo < CURDATE()'),
            // --- CORRECCIÓN AQUÍ ---
            // Usamos COALESCE para asegurar que SUM devuelva 0 en lugar de NULL si no hay libros
            connection.query('SELECT COALESCE(SUM(Disponibilidad_Libro), 0) as total FROM libro')
        ]);

        res.json({
            totalLibros: librosRes.total,
            totalUsuarios: usuariosRes.total,
            totalAutores: autoresRes.total,
            prestamosActivos: activosRes.total,
            prestamosVencidos: vencidosRes.total, // Reemplaza a "pendientes"
            librosDisponibles: disponiblesRes.total
        });
        
    } catch (err) {
        console.error('Error al obtener estadísticas del dashboard:', err);
        res.status(500).send('Error al obtener estadísticas');
    } finally {
        if (connection) connection.release();
    }
});

// CONSULTA 2: Lista de Préstamos Vencidos
app.get('/consultas/vencidos-detalle', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT 
                p.Id_Prestamo, p.Fecha_Entrega_Prestamo,
                u.Prim_Nom_Usuario, u.Prim_Apelli_Usuario,
                l.Nombre_Libro
             FROM prestamo p
             JOIN usuario u ON p.Id_Usuario = u.Id_Usuario
             JOIN libro l ON p.Id_Libro = l.Id_Libro
             WHERE p.Fecha_Devolucion IS NULL 
               AND p.Fecha_Entrega_Prestamo < CURDATE()
             LIMIT 5` // Limitamos a 5 para el dashboard
        );
        res.json(rows);
    } catch (err) {
        console.error('Error al obtener préstamos vencidos:', err);
        res.status(500).send('Error al obtener préstamos vencidos');
    }
});

// CONSULTA 3: Libros más Prestados
app.get('/consultas/mas-prestados', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT 
                l.Id_Libro, 
                l.Nombre_Libro, 
                l.Disponibilidad_Libro,
                COUNT(p.Id_Libro) as total_prestamos
             FROM prestamo p
             JOIN libro l ON p.Id_Libro = l.Id_Libro
             GROUP BY l.Id_Libro, l.Nombre_Libro, l.Disponibilidad_Libro
             ORDER BY total_prestamos DESC
             LIMIT 5` // Top 5
        );
        res.json(rows);
    } catch (err) {
        console.error('Error al obtener libros más prestados:', err);
        res.status(500).send('Error al obtener libros más prestados');
    }
});

// ===============================================
// === 8. Iniciar el servidor
// ===============================================
app.listen(port, () => {
  console.log(`Servidor CRUD completo corriendo en http://localhost:${port}`);
  console.log('Presiona Ctrl + C para detener el servidor.');
});