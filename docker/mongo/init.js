db.createUser({
  user: 'invoice_user',
  pwd: 'invoice_pass',
  roles: [{ role: 'readWrite', db: 'invoice_generator' }]
});
