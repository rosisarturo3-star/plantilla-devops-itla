const express = require('express');
const path = require('path');
const { createDatabase } = require('./database');

function createApp(options = {}) {
  const app = express();
  const db = createDatabase(options.dbPath);

  app.locals.database = db;

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  const metricas = {
    solicitudes: 0,
    errores: 0,
    inicio: Date.now()
  };

  app.use((req, res, next) => {
    metricas.solicitudes++;
    const t0 = Date.now();

    res.on('finish', () => {
      if (res.statusCode >= 500) metricas.errores++;

      if (process.env.NODE_ENV !== 'test') {
        console.log(JSON.stringify({
          nivel: 'info',
          metodo: req.method,
          ruta: req.path,
          estado: res.statusCode,
          ms: Date.now() - t0
        }));
      }
    });

    next();
  });

  app.get('/health', (req, res) => {
    try {
      db.prepare('SELECT 1').get();
      res.json({ estado: 'ok', baseDatos: 'conectada' });
    } catch {
      res.status(503).json({
        estado: 'error',
        baseDatos: 'desconectada'
      });
    }
  });

  app.get('/metrics', (req, res) => {
    const { total } = db.prepare(
      'SELECT COUNT(*) AS total FROM tareas'
    ).get();

    res.json({
      solicitudes: metricas.solicitudes,
      errores: metricas.errores,
      tareas: total,
      segundosActivo: Math.round(
        (Date.now() - metricas.inicio) / 1000
      )
    });
  });

  app.get('/api/tareas', (req, res) => {
    const tareas = db.prepare(`
      SELECT id, titulo, completada, creada_en
      FROM tareas
      ORDER BY id ASC
    `).all();

    res.json(tareas.map(t => ({
      ...t,
      completada: Boolean(t.completada)
    })));
  });

  app.post('/api/tareas', (req, res) => {
    const titulo = (
      req.body && typeof req.body.titulo === 'string'
    ) ? req.body.titulo.trim() : '';

    if (!titulo) {
      return res.status(400).json({
        error: 'El título es obligatorio'
      });
    }

    const result = db.prepare(`
      INSERT INTO tareas (titulo)
      VALUES (?)
    `).run(titulo);

    const tarea = db.prepare(`
      SELECT id, titulo, completada, creada_en
      FROM tareas
      WHERE id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({
      ...tarea,
      completada: Boolean(tarea.completada)
    });
  });

  app.patch('/api/tareas/:id', (req, res) => {
    const id = Number(req.params.id);

    const tarea = db.prepare(
      'SELECT * FROM tareas WHERE id = ?'
    ).get(id);

    if (!tarea) {
      return res.status(404).json({
        error: 'Tarea no encontrada'
      });
    }

    const nuevaCompletada = tarea.completada ? 0 : 1;

    db.prepare(`
      UPDATE tareas
      SET completada = ?
      WHERE id = ?
    `).run(nuevaCompletada, id);

    const actualizada = db.prepare(
      'SELECT * FROM tareas WHERE id = ?'
    ).get(id);

    res.json({
      ...actualizada,
      completada: Boolean(actualizada.completada)
    });
  });

  app.delete('/api/tareas/:id', (req, res) => {
    const result = db.prepare(
      'DELETE FROM tareas WHERE id = ?'
    ).run(Number(req.params.id));

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Tarea no encontrada'
      });
    }

    res.status(204).send();
  });

  return app;
}

module.exports = { createApp };
