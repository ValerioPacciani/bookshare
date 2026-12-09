const User = require("../model/User.js");
const Book = require("../model/Book.js");
const mongoose = require("mongoose");

const getUserLocation = async (req, res) => {
  try {
    const userId = req.user._id; //id presente nel context
    if (!userId) {
      return res.status(404).json({ message: "utente inesistente" }); //this sould never happen becouse we are logged in the context
    }
    const user = await User.findById(userId);
    const userLocation = user.location;
    const userFlag = user.geoSettingAuto;
    return res.status(200).json({location: userLocation,geoSettingAuto: userFlag});
  } catch (error) {
    console.log("Error on location retrieve : ", error.message);
    return res.status(500).json({ message: "Errore" });
  }
};

const getUserData = async (req, res) => {
  try {
    const userId = req.user._id;
    if (!userId) {
      return res.status(404).json({ message: "utente inesistente" });
    }
    const user = await User.findById(userId);
    //console.log(user);
    return res.status(200).json(user);
  } catch (e) {
    return res
      .status(500)
      .json({ message: "errore server", errore: e.message });
  }
};

const updateTrustiness = async(req,res) => {
  try {
    const userId = req.user._id;
    if(!userId) {
       return res.status(500).json({message: "utente non trovato"})
    }
    const amount = req.body.amount; //valore del decremento/incremnto, i valori positivi incrementano, i valori negativi decrementano
    const trusutiness = await User.findByIdAndUpdate(userId, {
      $inc : {trust_index : amount} },
      {new : true}
    );
    return res.status(200).json({message:"trust_index modificato correttamente"})


  } catch (e) {
    return res.status(500).json({message: "errore aggiornamento trust index"})


  }

}

const getExternalUserBookStatistics = async(req,res) => {
  try {
    const transId = req.params.id;
    console.log("transId",transId);
    if (!transId) {
      return res.status(404).json({message:"utente inesistente"})
    }
    const userId = new mongoose.Types.ObjectId(transId);
    let StatResponse = { //oggetto che conterrà le statistiche, per la riposta al frontend
          total_books : 0,
          total_books_on_share: 0,
          number_of_categories : {}, //una mappa del tipo nome_categoria : numero di libri che hanno quella categoria
          number_of_genres : {},
          reading_percentage_average : 0,
          total_read_books : 0, 
        }
        //FILTRI STATISTICI PER NUMERI INTERI SEMPLICI
        const totalBooks = await Book.aggregate([{
          $match : {
            owner : userId
          }},
          {$group :{
            //ragruppo per owner, ovvero prendo ogni libro e per ogni record creo il campo total, che avra sommato ogni record preso
            _id :"$owner", //necessario per la sintassi di group
            total : {$sum: 1}
    
          }
        
        }])
          const totalBooksShared = await Book.aggregate([{
          $match : {
            owner : userId,
            isOnShare : true
          }},
          {$group :{
            
            _id :"$owner", 
            total : {$sum: 1}
    
          }
        
        }])
        const totalBooksRead = await Book.aggregate([{
          $match : {
            owner : userId,
            read_percentage: 100
          }},
          {$group :{
            
            _id :"$owner", 
            total : {$sum: 1}
    
          }
        
        }])
    
        const AverageReadPercentage = await Book.aggregate([
          { $match : {
            owner : userId,
            read_percentage : {$ne : 0}
          }},
          { $group : {
            _id : "$owner",
            average : {$avg: "$read_percentage"}
          }
            }])
    
        StatResponse.total_books = totalBooks[0]?.total
        StatResponse.total_books_on_share = totalBooksShared[0]?.total
        StatResponse.total_read_books = totalBooksRead[0]?.total
        const read_percentage = AverageReadPercentage[0]?.average
        StatResponse.reading_percentage_average = Math.trunc(read_percentage * 100) / 100
       
          //FILTRI PER LE MAPPE 
    
        const GenresCount = await Book.aggregate([
          {$match :{
            owner: userId
          }},
          {$group : {
            _id : "$book_type",
            total : {$sum : 1 }
          }
    
          }
        ])
    
        const CategoriesCount = await Book.aggregate([
          {$match :{
            owner: userId
          }},
          {
            //scompatta l'array di categorie in modo che ognuno possa entrare una sola volta nell _id
            $unwind: "$categories"
          },
          {$group : {
            _id : "$categories",
            total : {$sum : 1 }
          }
    
          }
        ])
    StatResponse.number_of_categories = CategoriesCount;
    StatResponse.number_of_genres = GenresCount;
    return (res.status(200).json(StatResponse))
  }
  catch (e) {
    console.error("ERRORE STATISTICHE:", e.message)
    return res.status(500).json({message: "errore server"})
  }
}

const getExternalUserData = async(req,res) => {
  try{  
    const userId = req.params.id;
    if (!userId) {
      return res.status(404).json({message:"utente inesistente"})
    }
    const user = await User.findById(userId).select("-password");
    //sezioni bookData

    let StatResponse = { //oggetto che conterrà le statistiche, per la riposta al frontend
      total_books : 0,
      total_books_on_share: 0,
      number_of_categories : {}, //una mappa del tipo nome_categoria : numero di libri che hanno quella categoria
      number_of_genres : {},
      reading_percentage_average : 0,
      total_read_books : 0, 
    }



    

    console.log(user)
    return res.status(200).json(user);

  } catch (e)
  { 
    console.log(e.message)
    return res.status(500).json({message: e.message})}
}


//immagini

const updateGenresImages = async(req,res) => {
  try {
    const UserId = req.user._id;
      if (!UserId) {
        return res.status(404).json({message:"utente inesistente"})
      }
    const genre = req.params.genre
      if (!genre) {
        //TODO magari mettere un cotrollo sulle categorie disponibili
        return res.status(404).json({message:"genere inesistente"})
      }
    let genre_image =  req.file.path;
    if(!genre_image) {
      return res.status(404).json({message:"immagine non trovata"})
    } 
    const updatedUser = await User.findByIdAndUpdate(UserId,
      {$set: {
        genres_images:{
          genres :  genre_image
        }
      }
    },
    {new: true} //questo serve per far tornare a mongo il valore aggiornato e non il precedente
    )
 
    return res.status(200).json({message: "immagini aggiornate"})
  }
  
  catch(e) {
    console.log(e.message)
   return  res.status(500).json({message : e.message})
  }




}
const updateGeoFlag  = async (req,res) => {
  try {
    const userId = req.user._id
    const status = req.body.status
    if (!userId) {
      return res.status(400).json({message : "utente non trovato"})
    }
    if (status) {
    const resp = await User.findByIdAndUpdate(userId,
      {geoSettingAuto: true}
    )
      return res.status(200).json({message :"true"})
    } else if (!status) {
      const resp = await User.findByIdAndUpdate(userId,
        {geoSettingAuto : false}
      )

      return res.status(200).json({message :"false"})
    }
  } catch (e) {
    return res.status(500).json({message : e.message})
  }


}

const getGenreImage = async(req,res) => {
  try {
    const UserId = req.user._id
    if (!UserId) {
        return res.status(404).json({message:"utente inesistente"})
      }

      //TOFIX ritorna un oggetto vuoto
    const userselected = await User.findById(UserId).select("genres_images -_id").lean() //lean mi permette di non far tornare un moongoose document ma direttamente un json, tanto in questo caso non ho bisogno di funzioni moongose, risparmio CPU 
  
    
    return res.status(200).json(userselected);
      
  } catch (e)
    {
      console.log("error:",e)
      return res.status(500).json({message:"server error"})
  }


}

//prefernze del profilo 

const RetrieveSettings = async(req,res) => {
  try {
    const userId = req.user._id;

    const Upref = await User.findById(
      userId,
      "profile_visibility",
    )

    res.json({message:"retrieved settings", Upref});
  

  } catch (e) {
    console.log(e)
    res.status(500).json({message: "Errore del server", error: error.message})
  }
}

const updateProfileSettings = async(req,res) => {
  try {
    const userId = req.user._id; 
    const newPref = req.body; //le preferenze del profilo sono una mappa a 4 coincide con quella nel database 

    if (!userId) {
      return res.status(404).json({message:"utente inesistente"})
    }
    
    const updatedPref = await User.findByIdAndUpdate(
      userId,
      {profile_visibility:newPref
      
      },
      {new : true} //per fare in modo che in updatedPref ci sia la versione aggiornata
    )

      res.json({ message: "Aggiornato con successo!",});
    } catch (error) {
        res.status(500).json({ message: "Errore del server", error: error.message });
    }
   }

//update geolocalazitaion
const updateUserLocation = async(req,res) => {
try{
  const userId = req.user._id;
  if(!userId) {
      return res.status(404).json({message:"utente inesistente"})
    }
    const {lat,long} = req.body
    const resp = await User.findByIdAndUpdate(userId,
      {location : {
        
      type: "Point",
      coordinates: [lat, long] // in GeoJSON l'ordine è [longitudine, latitudine]
    }
      }
    ) 
    res.status(200).json({message: "new coords are:" + long +lat })
    
  }
  catch (e) {
    res.status(500).json({message:"server error"})
  }
}



const updateProfileData = async(req,res) => {
    const userId = req.user._id;
    if(!userId) {
      return res.status(404).json({message:"utente inesistente"})
    }
    try {
        const { name,surname,display_name } = req.body;
        const external_links = req.body.external_links;
        const {facebook,telegram,instagram,whatsapp} = external_links
        console.log("body", req.body)
    
        //controllo se esistono, se non esistono devo prendere quelli gia presenti
        const fieldsToUpdate = { external_links :{}}
        if (name !== undefined) fieldsToUpdate.name = name;
        if (surname !== undefined) fieldsToUpdate.surname = surname;
        if (display_name !== undefined) fieldsToUpdate.display_name = display_name;

        
        console.log ("toupdate",fieldsToUpdate)

        if (facebook !== undefined) fieldsToUpdate.external_links.facebook = facebook;
        if (instagram !== undefined) fieldsToUpdate.external_links.instagram = instagram;
        if (telegram !== undefined) fieldsToUpdate.external_links.telegram = telegram;
        if (whatsapp !== undefined) fieldsToUpdate.external_links.whatsapp= whatsapp;

        

        let avatar_image = "";
        if (req.file) {
          avatar_image = req.file.path;
          const updatedprofile = await User.findByIdAndUpdate(userId,{
            avatar: avatar_image
          },
        {new : true})
        return res.status(200).json({message :"immagine aggiornata"})
        } else {
          const userData = await User.findById(userId); 
          avatar_image = userData.avatar

        }
        const updatedProfile = await User.findByIdAndUpdate(userId, {
          $set : fieldsToUpdate},
      {new : true})
         return res.status(200).json({message :"dati utente aggiornati",updatedUser:updatedProfile})

    } catch (e) {
      return res.status(500).json({message:"server error",error : e.message})
    }

  


}




module.exports = {
  getUserData,
  getUserLocation,
  getExternalUserData,
  updateGenresImages,
  getGenreImage,
  updateProfileSettings,
  updateTrustiness,
  RetrieveSettings,
  updateProfileData,
  getExternalUserBookStatistics,
  updateGeoFlag,
  updateUserLocation
};
