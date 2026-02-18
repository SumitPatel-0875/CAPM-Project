const cds = require('@sap/cds');
const { SELECT, INSERT } = require('@sap/cds/lib/ql/cds-ql');

module.exports = cds.service.impl(async function () {

  // Action Implementation 
  this.on('userVerification', async (req) => {
    const { Users } = this.entities;
    const { email, password } = req.data;
    const user = await SELECT.one.from(Users).where({ email: email });

    if (!user) return req.error(404, "User Not Found!");

    if (user.password === password) {
      return `Confirmation: Login Successful for UserId ${user.userId}`;
    } else {
      return req.error(401, 'Invalid Password');
    }
  });


  this.on('getStockByCategory', async (req) => {
    // groupBy implementation
    const result = await SELECT.from('NurseryService.Plants')
      .columns([
        'category_categoryId as category',
        'sum(stockQuantity) as totalStock',
        'count(plantId) as plantTypesCount'
      ]
      )
      .groupBy('category_categoryId');

    return result;
  });


  // function with parameter 
  this.on('getPlantsByCategory', async (req) => {
    const { categoryName } = req.data;

    // join Implementation 
    let result = await SELECT.from('NurseryService.Plants as P')
      .join('NurseryService.Categories as C')
      .on('P.category_categoryId = C.categoryId')
      .columns([
        'P.plantId',
        'P.commonName',
        'P.price',
        'C.categoryName'
      ]);

    // implementation of left join 
    let leftJoinResult = await SELECT.from('NurseryService.Plants as P')
      .leftJoin('NurseryService.Categories as C')
      .on('P.category_categoryId = C.categoryId')
      .columns([
        'P.plantId',
        'P.commonName',
        'P.price',
        'C.categoryName'
      ]);

    // implementation of right join 
    let rightJoinResult = await SELECT.from('NurseryService.Plants as P')
      .rightJoin('NurseryService.Categories as C')
      .on('P.category_categoryId = C.categoryId')
      .columns([
        'P.plantId',
        'P.commonName',
        'P.price',
        'C.categoryName'
      ]);
    //  implementation of full outer join 
    let fullJoinResult = await SELECT.from('NurseryService.Plants as P')
      .fullJoin('NurseryService.Categories as C')
      .on('P.category_categoryId = C.categoryId')
      .columns([
        'P.plantId',
        'P.commonName',
        'P.price',
        'C.categoryName'
      ]);



    if (!result) {
      req.warn('404', `Plant not found for this category : ${categoryName}`);
    }

    return result;
  });
  // on, before , after 
  const { Users } = this.entities;
  this.before('CREATE', Users, async (req) => {
    const user = req.data;

    // checking validation  for email and password  

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!user.email || !emailRegex.test(user.email)) {
      return req.reject(400, `The email '${user.email || ""}' is not in a valid format.`);
    }

    if (!user.password || user.password.length < 8) {
      return req.reject(400, 'Password must be at least 8 characters long.');
    }
  });

  this.after(['CREATE', 'READ'], Users, (each) => {

    if (each.password) {
      delete each.password;
      console.log(`Masked sensitive data for user: ${each.email}`);
    }

  });

  // SQL SYNTAX CREATE , READ , UPDATE , DELETE 
  const { Plants } = this.entities;
  this.on('CREATE', Plants, async (req) => {

    const result = await INSERT.into(Plants).entries(req.data);

    console.log(`Successfully stored plant. Rows affected: ${result.affectedRows}`);

    return req.data;
  });

  // READ PLANTS INFORMATION 

  this.on('READ', Plants, async (req) => {

    let result = await SELECT.from(Plants).orderBy({ plantId: 'desc' });

    console.log(result);
    return result;
  });

  // UPDATE PLANTS INFORMATION 

  this.on('UPDATE', Plants, async (req) => {
    const data = req.data;
    const plantId = req.params[0].plantId;
    let result = await UPDATE(Plants)
      .set(data)
      .where({ plantId: plantId });

    if (result > 0) {
      console.log('plant Updated');
      return req.data;
    }
    return req.reject('404', 'Plant Not Found!');
  });

  // DELETE PLANT USING  (PlantId)
  this.on('DELETE', Plants, async (req) => {
    const { plantId } = req.params[0].plantId;

    let result = await DELETE
      .from(Plants).where({ plantId: plantId });

    if (result > 0) {
      console.log('delete plant');
      return;
    }
    return req.reject('404', `Plant Not found for plantId ${plantId}`);
  });



});