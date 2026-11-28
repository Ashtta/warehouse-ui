import { test, expect } from '@playwright/test';

const credentials = (role: 'ADMIN'|'AUDITOR'|'TECHNICIAN') => {
  const username = process.env[`EVAL_${role}_USERNAME`] || `demo_${role.toLowerCase()}`;
  const password = process.env[`EVAL_${role}_PASSWORD`];
  if (!password) throw new Error(`Set EVAL_${role}_PASSWORD to a disposable local test password.`);
  return { username, password };
};

async function login(page:any, role:'ADMIN'|'AUDITOR'|'TECHNICIAN') {
  const c=credentials(role);
  await page.goto('/');
  await page.getByLabel('Username').fill(c.username);
  await page.getByLabel('Password').fill(c.password);
  await page.getByRole('button',{name:'Sign in'}).click();
  await expect(page.getByRole('heading',{name:'Warehouse floor'})).toBeVisible();
}

test('technician loads a pallet to a free bay and unloads it back out of stock', async ({page}) => {
  await login(page,'TECHNICIAN');
  await page.getByRole('button',{name:'Load pallet'}).click();
  await page.getByPlaceholder('e.g. PLT-1011').fill(`E2E-${Date.now()}`);
  await page.getByPlaceholder('Scan or enter barcode').fill(`TEST-${Date.now()}`);
  await page.getByPlaceholder('e.g. Organic green tea').fill('Playwright sample tea');
  await page.getByLabel('Quantity').fill('7');
  const destination=await page.getByLabel('Destination').locator('option').nth(1).getAttribute('value');
  await page.getByLabel('Destination').selectOption(destination!);
  await page.getByRole('button',{name:'Confirm load'}).click();
  await expect(page.getByRole('status')).toContainText('loaded into');
  await page.getByRole('button',{name:`${destination}, occupied`}).click();
  await expect(page.locator('.detail-panel .pallet-card').getByText('Playwright sample tea')).toBeVisible();
  await page.getByRole('button',{name:'Unload pallet'}).click();
  await page.getByRole('button',{name:'Unload pallet'}).last().click();
  await expect(page.getByRole('status')).toContainText('is now free');
});

test('auditor can inspect occupancy but does not receive stock operation controls', async ({page}) => {
  await login(page,'AUDITOR');
  await expect(page.getByRole('button',{name:'Load pallet'})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Analytics'})).toHaveCount(1);
  await page.getByRole('button',{name:'Analytics'}).click();
  await expect(page.getByRole('heading',{name:'Warehouse analytics'})).toBeVisible();
  await expect(page.locator('.chart-column')).toHaveCount(7);
  const token=await page.evaluate(()=>localStorage.getItem('access'));
  const apiBase=process.env.API_BASE_URL||process.env.VITE_API_BASE_URL||'http://127.0.0.1:8000';
  const denied=await page.request.post(`${apiBase}/api/load/`,{headers:{Authorization:`Bearer ${token}`},data:{number:`AUDIT-${Date.now()}`,barcode:`AUDIT-${Date.now()}`,product:'Must be denied',quantity:1,location:'A2'}});
  expect(denied.status()).toBe(403);
});

test('admin can reach account management and create an auditor account', async ({page}) => {
  await login(page,'ADMIN');
  await page.getByRole('button',{name:'Team & access'}).click();
  await expect(page.getByRole('heading',{name:'Team & access'})).toBeVisible();
  const token=await page.evaluate(()=>localStorage.getItem('access'));
  const apiBase=process.env.API_BASE_URL||process.env.VITE_API_BASE_URL||'http://127.0.0.1:8000';
  const list=await page.request.get(`${apiBase}/api/users/`,{headers:{Authorization:`Bearer ${token}`}});
  const own=(await list.json()).find((u:any)=>u.username===credentials('ADMIN').username);
  await expect(page.getByRole('row').filter({hasText:own.username}).getByRole('button',{name:'Remove access'})).toBeDisabled();
  const selfDisable=await page.request.patch(`${apiBase}/api/users/${own.id}/`,{headers:{Authorization:`Bearer ${token}`},data:{is_active:false}});
  expect(selfDisable.status()).toBe(400);
  const selfDemote=await page.request.patch(`${apiBase}/api/users/${own.id}/`,{headers:{Authorization:`Bearer ${token}`},data:{role:'auditor'}});
  expect(selfDemote.status()).toBe(400);
  await page.getByRole('button',{name:'Add user'}).click();
  const username=`e2e_auditor_${Date.now()}`;
  await page.locator('.modal').getByLabel('Username').fill(username);
  await page.locator('.modal').getByLabel('Temporary password').fill('LocalTestOnly!123');
  await page.locator('.modal').getByLabel('Role').selectOption('auditor');
  await page.getByRole('button',{name:'Create account'}).click();
  await expect(page.getByRole('row').filter({hasText:username})).toBeVisible();
});
