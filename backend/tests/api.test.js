const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const ServiceRequest = require('../src/models/ServiceRequest');
const { ROLES, PRIORITIES, STATUSES } = require('../src/utils/constants');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./setup');

describe('Service Request Management API', () => {
  let admin;
  let employee1;
  let employee2;
  let inactiveEmployee;

  const loginAs = async (email, password = 'Password123!') => {
    const agent = request.agent(app);
    const res = await agent.post('/api/auth/login').send({ email, password });
    return { agent, res };
  };

  beforeAll(async () => {
    await setupTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    admin = await User.create({
      name: 'Admin User',
      email: 'admin@test.local',
      password: 'Password123!',
      role: ROLES.ADMIN,
      isActive: true,
    });

    employee1 = await User.create({
      name: 'Employee One',
      email: 'emp1@test.local',
      password: 'Password123!',
      role: ROLES.EMPLOYEE,
      isActive: true,
    });

    employee2 = await User.create({
      name: 'Employee Two',
      email: 'emp2@test.local',
      password: 'Password123!',
      role: ROLES.EMPLOYEE,
      isActive: true,
    });

    inactiveEmployee = await User.create({
      name: 'Inactive Employee',
      email: 'inactive@test.local',
      password: 'Password123!',
      role: ROLES.EMPLOYEE,
      isActive: false,
    });
  });

  test('1. Admin login with valid credentials sets HttpOnly cookie and omits password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.local',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('admin@test.local');
    expect(res.body.user.role).toBe(ROLES.ADMIN);
    expect(res.body.user.password).toBeUndefined();

    const setCookie = res.headers['set-cookie'];
    expect(setCookie).toBeDefined();
    expect(setCookie[0]).toMatch(/srm_token=/);
    expect(setCookie[0]).toMatch(/HttpOnly/i);
  });

  test('2. Login with invalid credentials returns 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.local',
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  test('3. Access protected endpoint without JWT returns 401', async () => {
    const meRes = await request(app).get('/api/auth/me');
    expect(meRes.status).toBe(401);

    const requestsRes = await request(app).get('/api/requests');
    expect(requestsRes.status).toBe(401);

    const myRes = await request(app).get('/api/requests/my');
    expect(myRes.status).toBe(401);
  });

  test('4. Employee cannot create service requests (403)', async () => {
    const { agent } = await loginAs(employee1.email);

    const res = await agent.post('/api/requests').send({
      title: 'Unauthorized request attempt',
      description: 'An employee should never be permitted to create a service request.',
      priority: PRIORITIES.HIGH,
    });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(await ServiceRequest.countDocuments()).toBe(0);
  });

  test('5. Admin can create service requests (201)', async () => {
    const { agent } = await loginAs(admin.email);

    const res = await agent.post('/api/requests').send({
      title: 'Setup CI/CD pipeline',
      description: 'Configure automated linting, unit testing, and staging deploys for the web app.',
      priority: PRIORITIES.HIGH,
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Setup CI/CD pipeline');
    expect(res.body.data.status).toBe(STATUSES.PENDING);
    expect(res.body.data.createdBy._id).toBe(admin._id.toString());
    expect(res.body.data.assignedTo).toBeNull();
  });

  test('6. Admin can assign active employee and cannot assign inactive employee', async () => {
    const { agent } = await loginAs(admin.email);

    const created = await ServiceRequest.create({
      title: 'Fix mail server relay',
      description: 'Outbound transactional emails are queued longer than expected on relay host.',
      priority: PRIORITIES.HIGH,
      createdBy: admin._id,
    });

    const inactiveRes = await agent
      .patch(`/api/requests/${created._id}/assign`)
      .send({ employeeId: inactiveEmployee._id.toString() });
    expect(inactiveRes.status).toBe(400);

    const assignRes = await agent
      .patch(`/api/requests/${created._id}/assign`)
      .send({ employeeId: employee1._id.toString() });

    expect(assignRes.status).toBe(200);
    expect(assignRes.body.data.assignedTo._id).toBe(employee1._id.toString());
    expect(assignRes.body.data.assignedTo.password).toBeUndefined();
  });

  test('7. Employee can view only their assigned requests', async () => {
    await ServiceRequest.create([
      {
        title: 'Task for Employee One',
        description: 'This service request is explicitly assigned to employee one.',
        priority: PRIORITIES.MEDIUM,
        assignedTo: employee1._id,
        createdBy: admin._id,
      },
      {
        title: 'Task for Employee Two',
        description: 'This service request is explicitly assigned to employee two.',
        priority: PRIORITIES.LOW,
        assignedTo: employee2._id,
        createdBy: admin._id,
      },
    ]);

    const { agent } = await loginAs(employee1.email);
    const res = await agent.get('/api/requests/my');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Task for Employee One');
    expect(res.body.pagination.total).toBe(1);
  });

  test("8. Employee cannot access or modify another employee's request (403)", async () => {
    const otherRequest = await ServiceRequest.create({
      title: 'Confidential HR system fix',
      description: 'Assigned strictly to employee two; employee one must be blocked.',
      priority: PRIORITIES.HIGH,
      assignedTo: employee2._id,
      createdBy: admin._id,
    });

    const { agent } = await loginAs(employee1.email);

    const viewRes = await agent.get(`/api/requests/${otherRequest._id}`);
    expect(viewRes.status).toBe(403);

    const updateRes = await agent
      .patch(`/api/requests/${otherRequest._id}/status`)
      .send({ status: STATUSES.IN_PROGRESS });
    expect(updateRes.status).toBe(403);
  });

  test('9. Employee can update assigned request status following valid transitions', async () => {
    const assignedRequest = await ServiceRequest.create({
      title: 'Replace conference room webcam',
      description: 'Install replacement USB webcam and test audio/video quality in Room 2A.',
      priority: PRIORITIES.MEDIUM,
      status: STATUSES.PENDING,
      assignedTo: employee1._id,
      createdBy: admin._id,
    });

    const { agent } = await loginAs(employee1.email);

    const toInProgress = await agent
      .patch(`/api/requests/${assignedRequest._id}/status`)
      .send({ status: STATUSES.IN_PROGRESS });
    expect(toInProgress.status).toBe(200);
    expect(toInProgress.body.data.status).toBe(STATUSES.IN_PROGRESS);

    const toCompleted = await agent
      .patch(`/api/requests/${assignedRequest._id}/status`)
      .send({ status: STATUSES.COMPLETED });
    expect(toCompleted.status).toBe(200);
    expect(toCompleted.body.data.status).toBe(STATUSES.COMPLETED);
  });

  test('10. Invalid status value and invalid transitions are rejected (400)', async () => {
    const reqDoc = await ServiceRequest.create({
      title: 'Audit firewall rules',
      description: 'Review inbound and outbound rules on the production edge firewall.',
      priority: PRIORITIES.HIGH,
      status: STATUSES.PENDING,
      assignedTo: employee1._id,
      createdBy: admin._id,
    });

    const { agent } = await loginAs(employee1.email);

    const invalidEnumRes = await agent
      .patch(`/api/requests/${reqDoc._id}/status`)
      .send({ status: 'ARCHIVED' });
    expect(invalidEnumRes.status).toBe(400);

    // PENDING -> COMPLETED is disallowed directly
    const invalidTransitionRes = await agent
      .patch(`/api/requests/${reqDoc._id}/status`)
      .send({ status: STATUSES.COMPLETED });
    expect(invalidTransitionRes.status).toBe(400);
  });

  test('Admin dashboard stats aggregation and filtering work accurately', async () => {
    await ServiceRequest.create([
      {
        title: 'Network outage floor 2',
        description: 'Switch port flapping on floor 2 causing packet drops for all users.',
        priority: PRIORITIES.HIGH,
        status: STATUSES.PENDING,
        assignedTo: employee1._id,
        createdBy: admin._id,
      },
      {
        title: 'Install design software',
        description: 'Install licensed vector graphics tool on marketing workstation.',
        priority: PRIORITIES.LOW,
        status: STATUSES.IN_PROGRESS,
        assignedTo: employee2._id,
        createdBy: admin._id,
      },
      {
        title: 'Keyboard replacement',
        description: 'Deliver replacement mechanical keyboard to desk 14B in engineering.',
        priority: PRIORITIES.LOW,
        status: STATUSES.COMPLETED,
        assignedTo: employee1._id,
        createdBy: admin._id,
      },
    ]);

    const { agent } = await loginAs(admin.email);

    const statsRes = await agent.get('/api/requests/dashboard/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.stats.total).toBe(3);
    expect(statsRes.body.data.stats.pending).toBe(1);
    expect(statsRes.body.data.stats.inProgress).toBe(1);
    expect(statsRes.body.data.stats.completed).toBe(1);
    expect(statsRes.body.data.stats.activeEmployees).toBe(2);

    const filteredRes = await agent.get('/api/requests?status=PENDING&priority=HIGH&search=network');
    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body.data).toHaveLength(1);
    expect(filteredRes.body.data[0].title).toBe('Network outage floor 2');

    const empListRes = await agent.get('/api/requests/employees');
    expect(empListRes.status).toBe(200);
    expect(empListRes.body.data).toHaveLength(2);
    expect(empListRes.body.data.every((e) => e.password === undefined)).toBe(true);
  });

  test('Invalid ObjectId returns 400 and logout clears session cookie', async () => {
    const { agent } = await loginAs(admin.email);

    const badIdRes = await agent.get('/api/requests/not-a-valid-id');
    expect(badIdRes.status).toBe(400);

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const afterLogoutMe = await agent.get('/api/auth/me');
    expect(afterLogoutMe.status).toBe(401);
  });
});
