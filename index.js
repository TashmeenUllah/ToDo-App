import express from 'express';

import path from 'path';

const app = express()

import { MongoClient, ObjectId } from 'mongodb';  // ✅ ObjectId must be imported
import { log } from 'console';

const publicPath = path.resolve('./public');

app.use(express.static(publicPath));

app.set('views', path.resolve('./views'));

app.set('view engine', 'ejs');


const dbName= "node-project";

const collectionName = "todo";

const url = 'mongodb://localhost:27017';

const client = new MongoClient(url);

// const connection= async ()=>{

//     const connect= await client.connect(); // Connect Nodejs Application With MongoDb

//     return await connect.dbName();

// }


const connection = async () => {
    
    await client.connect();                        // connect to MongoDB

    const db = client.db(dbName);                 // select database

    return db.collection(collectionName);          // return collection

}

app.use(express.urlencoded({extended: false}));


app.get('/', async (req, res) => {

    const collection = await connection();

    const result = await collection.find().toArray();

    console.log(result);

    res.render('list', { result });   // ✅ only one render, with data

});

app.get('/add', (req, res) => {

    res.render('add');

});

app.get('/update', (req, res) => {

    res.render('update');

});

app.post('/update', (req, res) => {

    res.redirect('/');

});
// Route to handle adding a new item
app.post('/add', async (req, res) => {

    const collection = await connection();  // ✅ rename db to collection

    const result = await collection.insertOne(req.body);
    
    if(result){
    
        res.redirect('/');
    
    }else{
    
        res.redirect('/add');
    
    }
})
//Route to handle deletion of a single item
app.post('/delete/:id', async (req, res) => {

    const collection = await connection();

    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });

    if(result){

        res.redirect('/');

    }else{

        res.send('Some Error');

    }
});

// Route to render the update form with existing data
   app.get('/update/:id', async (req, res) => {

    const collection = await connection();

    const result = await collection.findOne({ _id: new ObjectId(req.params.id) });


    console.log(result);

    if(result){

        res.render('update',{result});   // ✅ render update view with data      
    }else{

        res.send('Some Error');
    }

});        // ✅ only one

// Route to handle the update form submission
 app.post('/update/:id', async (req, res) => {

    const collection = await connection();

    const filter = { _id: new ObjectId(req.params.id) };       

    const updatedData = { $set: { title: req.body.title, description: req.body.description } };  

    const result = await collection.updateOne(filter, updatedData);

    if(result){

        res.redirect('/');

    }else{

        res.send('Some Error');

    }
});

//Deleting Mulitple Items

app.post('/multidelete', async (req, res) => {

    console.log('BODY:', req.body);  // add this

    const collection = await connection();

    let selected = req.body.selectedtask;
    
    if(!selected) return res.redirect('/');  // nothing checked
    
    if(!Array.isArray(selected)) selected = [selected];  // ✅ convert single string to array
    
    const selectedTasks = selected.map(id => new ObjectId(id));

    await collection.deleteMany({ _id: { $in: selectedTasks } });

    res.redirect('/');

});

app.listen(3200);


