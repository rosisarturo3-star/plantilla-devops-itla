const request = require('supertest');
const { createApp } = require('../src/app');

describe('API de tareas', () => {
  let app;

  beforeEach(() => {
    app = createApp({ dbPath: ':memory:' });
  });

  afterEach(() => {
    app.locals.database.close();
  });

  test('GET /health responde ok', async () => {
    const r = await request(app).get('/health');

    expect(r.status).toBe(200);
    expect(r.body.estado).toBe('ok');
    expect(r.body.baseDatos).toBe('conectada');
  });

  test('POST /api/tareas crea una tarea', async () => {
    const r = await request(app)
      .post('/api/tareas')
      .send({ titulo: 'Configurar pipeline' });

    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({
      id: 1,
      titulo: 'Configurar pipeline',
      completada: false
    });
  });

  test('POST /api/tareas sin título devuelve 400', async () => {
    const r = await request(app)
      .post('/api/tareas')
      .send({});

    expect(r.status).toBe(400);
  });

  test('POST /api/tareas con título vacío devuelve 400', async () => {
    const r = await request(app)
      .post('/api/tareas')
      .send({ titulo: '   ' });

    expect(r.status).toBe(400);
  });

  test('GET /api/tareas devuelve las tareas registradas', async () => {
    await request(app)
      .post('/api/tareas')
      .send({ titulo: 'Primera tarea' });

    const r = await request(app).get('/api/tareas');

    expect(r.status).toBe(200);
    expect(r.body).toHaveLength(1);
    expect(r.body[0]).toMatchObject({
      titulo: 'Primera tarea',
      completada: false
    });
  });

  test('PATCH /api/tareas/:id alterna completada', async () => {
    await request(app)
      .post('/api/tareas')
      .send({ titulo: 'Escribir pruebas' });

    const r = await request(app).patch('/api/tareas/1');

    expect(r.status).toBe(200);
    expect(r.body.completada).toBe(true);
  });

  test('PATCH de una tarea inexistente devuelve 404', async () => {
    const r = await request(app).patch('/api/tareas/99');

    expect(r.status).toBe(404);
  });

  test('DELETE /api/tareas/:id elimina una tarea', async () => {
    await request(app)
      .post('/api/tareas')
      .send({ titulo: 'Tarea temporal' });

    const eliminar = await request(app).delete('/api/tareas/1');

    expect(eliminar.status).toBe(204);

    const listado = await request(app).get('/api/tareas');

    expect(listado.body).toHaveLength(0);
  });

  test('DELETE de una tarea inexistente devuelve 404', async () => {
    const r = await request(app).delete('/api/tareas/99');

    expect(r.status).toBe(404);
    expect(r.body.error).toBe('Tarea no encontrada');
  });

  test('GET /metrics cuenta solicitudes y tareas', async () => {
    await request(app)
      .post('/api/tareas')
      .send({ titulo: 'Medir' });

    const r = await request(app).get('/metrics');

    expect(r.status).toBe(200);
    expect(r.body.tareas).toBe(1);
    expect(r.body.solicitudes).toBeGreaterThanOrEqual(2);
  });
});
