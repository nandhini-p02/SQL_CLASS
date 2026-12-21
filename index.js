const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require("express");
const app = express();
const path=require("path");
const methodOverride = require("method-override");
const { v4: uuidv4 } = require("uuid");

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended:true}));

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));

let port =8080;


const connection = mysql.createConnection({
  host:'localhost',
  user:'root',
  database:'_yourDatabase',
  password:'_yourpassword'
});
//& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p

let getRandomUser = ()=> {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password()
  ];
}

//hoem route
app.get("/",(req,res)=>{
  let q = "select count(*) from user";
  try{
     connection.query(q,(err,result)=>{
      if(err) throw err;
      console.log(result[0]["count(*)"]);
      let x=result[0]["count(*)"];
      res.render("home.ejs",{x});
  });
  }catch(err){
    res.send("some erroe occured");
  }
 
});

//show route
app.get("/user",(req,res)=>{
  let q = "select id,username,email from user";
  try{
     connection.query(q,(err,users)=>{
      if(err) throw err;
      res.render("users.ejs",{users});
  });
  }catch(err){
    res.send("some erroe occured");
  }
 
});

//edit
app.get("/user/:id/edit",(req,res)=>{
  let {id}=req.params;
  let q=`select * from user where id='${id}'`;
  try{
     connection.query(q,(err,result)=>{
      if(err) throw err;
      let user = result[0];
      res.render("edit.ejs",{user});
  } );
  }catch(err){
    res.send("some erroe occured");
  }
  
});

//update(db) route
app.patch("/user/:id",(req,res)=>{
   let {id}=req.params;
   let {password: formpass,username: newUsername} = req.body;
  let q=`select * from user where id='${id}'`;
  try{
     connection.query(q,(err,result)=>{
      if(err) throw err;
      let user = result[0];
      //authentication
      if(formpass != user.password){
        res.send("wrong password");
      }else{
        let q2 = `UPDATE user SET username='${newUsername}' WHERE id='${id}'`;
        connection.query(q2,(err,result)=>{
          if(err) throw err;
          res.redirect("/user");
        });
      }
    //  res.send(user);
  } );
  }catch(err){
    res.send("some erroe occured");
  }

});

app.get("/user/new",(req,res)=>{
  res.render("new.ejs");
});
app.post("/user",(req,res)=>{
  let {username,email,password} = req.body;
  let id = uuidv4();
let q = `INSERT INTO user VALUES ('${id}', '${username}', '${email}', '${password}')`;  try{
     connection.query(q,(err,result)=>{
      if(err) throw err;
      let user = result[0];
      res.redirect("/user");
      } );
  }catch(err){
    res.send("some erroe occured");
  }

});

app.get("/user/:id",(req,res)=>{
  let {id} = req.params;

   let q=`select * from user where id='${id}'`;
  try{
     connection.query(q,(err,result)=>{
      if(err) throw err;
      let user = result[0];
      res.render("delete.ejs",{user});
  } );
  }catch(err){
    res.send("some erroe occured");
  }
});
app.delete("/user/:id", (req, res) => {
    let { id } = req.params;
    let { password } = req.body;

    let q = "SELECT * FROM user WHERE id = ?";

    connection.query(q, [id], (err, result) => {
        if (err) return res.status(500).send(err.message);
        if (result.length === 0) return res.send("User not found");

        let user = result[0];

        if (password !== user.password) {
            return res.send("Wrong password!");
        }

        let q2 = "DELETE FROM user WHERE id = ?";

        connection.query(q2, [id], (err, result) => {
            if (err) return res.status(500).send(err.message);
            res.redirect("/user");
        });
    });
});


app.listen(port,()=>{
  console.log("app is listening");
});




// //inserting new data
// let q = "INSERT INTO user VALUES ?";
// let data = [];
// for(let i=1;i<=100;i++){
//   data.push(getRandomUser());
// }
 

// try{
//   connection.query(q,[data],(err,result)=>{
//   if(err) throw err;
//   console.log(result);

// });
// }catch(err){
//   console.log(err);
// }

// connection.end();