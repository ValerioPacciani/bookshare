

const Book = require("../model/Book");
const User = require("../model/User");
const {BOOK_GENRES , BOOK_TYPES} = require("../utils/Costant")
//STANDARD CREATE;GET;DELETE;UPDATE  BOOKS
//________________________________________
const getAllBooks = async (req, res) => {
  try {
    const bookArr = await Book.find({ owner: req.user._id });
    res.status(200).json(bookArr);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

const getBookById = async (req, res) => {
  try {
    const book = await Book.findOne({
      _id: req.params.id,
      owner: req.user._id,
    }); //!ricorda in mongodb, tutti gli id generati autoamticamente sono _id. Inoltre sto usando l'url, quindi per prenderlo uso params.id
    if (!book) {
      return res.status(404).json({ message: "libro non presente" });
    } else {
      res.status(200).json(book);
    }
  } catch (error) {
    console.error("Errore getBookById:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

const createBook = async (req, res) => {
  try {
    const { title, author, isbn, isOnShare,book_type } = req.body;
    //Gestisco l immagine con multer e il campo file
    const categories = JSON.parse(req.body.categories)
    let coverImage = "";
    if (req.file) {
      coverImage = req.file.path; //ovvero l url dell immagine contenuta in req.file di multer, non i metadati
    } else {
      coverImage =
        "https://res.cloudinary.com/dcmko59gs/image/upload/v1781697204/book-cover-placeholder_a4t8on.png";
    }

    const owner = req.user._id; //sto usando il token per prendere l id dell autore
    if (!title || !author) {
      return res
        .status(400)
        .json({ message: "Titolo e autore sono obbligatori" });
    }
    const duplicate = await Book.findOne({
      title: title,
      author: author,
      owner: owner,
    }); //controllo se l utente ha già inserito un libro con lo stesso titolo e autore, per evitare duplicati;
    if (duplicate) {
      return res.status(400).json({ message: "Hai già inserito questo libro" });
    }
    const book = await Book.create({
      title, //equivalent to title: title , if the key = value we can shorthands to the key name
      author,
      isbn,
      book_type,
      coverImage,
      categories,
      owner,
      isOnShare,

    });
    res.status(201).json({ message: "Libro creato con successo", book });
  } catch (error) {
    console.log("errore di creazione", error.message);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

const deleteBook = async (req, res) => {
  try {
    const book = await Book.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });
    if (!book) {
      return res.status(404).json({ message: "Libro non trovato" });
    } else {
      res.status(200).json({ message: "Libro eliminato con successo" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

const updateBook = async (req, res) => {
  try {
    const { title, author, isbn, categories, isOnShare, read_percentage, book_type } = req.body;

    let coverImage = "";
    if (req.file) {
      coverImage = req.file.path;
    } else {
      const existingBook = await Book.findById(req.params.id); //if there is not a covber image, we should retrive the previus one already on the db-> Rember this is an update function
      coverImage = existingBook.coverImage;
    }

    const book = await Book.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { title, author, isbn, coverImage, categories, isOnShare, read_percentage, book_type },
      { new: true }, //ritorna il libro aggiornato
    );
    if (!book) {
      return res.status(404).json({ message: "Libro non trovato" });
    } else {
      res.status(200).json({ message: "Libro aggiornato con successo", book });
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

//UTILTIES
//________________________________________

const getBooksOnShare = async (req, res) => {
  try {
    const userId = req.params.id;

    const booksOnShare = await Book.find({
      owner: userId,
      isOnShare: true,
    });
    //console.log("booksonShare:", booksOnShare);
    return res.status(200).json(booksOnShare);
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Server Error", error: error.message });
  }
};

//Endpoints for the geolcalization systems
const getNearbyBooks = async (req,res) => {
  try { 
    const userId = req.user._id;
    const user = await User.findById(userId);
    const userLocation = user.location;

    const lat = userLocation.coordinates[1];
    const long = userLocation.coordinates[0];

    const radius = req.query.radius;

    const nearUsersResearch = await User.find({
      _id: { $ne: userId }, //exclude the active_user
      //this is the quesry we use to find a list of user that has these entryu in the db
      location: {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(long), parseFloat(lat)], //rember is lon firs and lat after
          },
          $maxDistance: parseFloat(radius), //radius of the research 
        },
      },
    });

    const nearUserIds = nearUsersResearch.map((u) => u._id);
     const nearBooksResearch = await Book.find({
    isOnShare: true,
    owner: { $in: nearUserIds, $ne: userId },
    }).populate("owner", "username location"); 
    return res.status(200).json(nearBooksResearch);

  }catch (e) {
    return res.status(500).json({message: "server error"})
  }
}




const getNearBooks = async (req, res) => {
  try {
    const userId = req.user._id; //id presente nel context
    if (!userId) {
      return res.status(404).json({ message: "utente inesistente" }); //this sould never happen becouse we are logged in the context
    }
    const user = await User.findById(userId);
    const userLocation = user.location;

    const lat = userLocation.coordinates[1];
    const long = userLocation.coordinates[0];
    //console.log("latitudine:", lat);
    //console.log("longitudine:", long);
    const radius = req.query.radius;
    //console.log("radius =", parseInt(radius));

    const nearUsersResearch = await User.find({
      _id: { $ne: userId }, //exclude the active_user
      //this is the quesry we use to find a list of user that has these entryu in the db
      location: {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(long), parseFloat(lat)], //rember is lon firs and lat after
          },
          $maxDistance: parseFloat(radius), //radius of the research 
        },
      },
    });
    return res.status(200).json(nearUsersResearch);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "server error", error: error.message });
  }
};

//ENDPOINT FOR COSTANTS
//__________________________________________________________________________________________

const getCostants = async(req,res) => {
  try {
    
    return res.status(200).json({
    genres: BOOK_GENRES,
    book_types: BOOK_TYPES
    })
  } catch(e) 
  {
    console.log("error", e.message)
    return res.status(500).json({message: e.message});
  }
}

//ENDPOINTS FOR STATISTICS 

const getBooksStatistics = async(req,res) => {
  try {
    const userId = req.user._id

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

    //console.log(CategoriesCount)
    const CategoriesReduced =  CategoriesCount.reduce((acc , curr ) => {
      if (curr.total != undefined) {
        acc[curr._id] = curr.total //equivale a mandare dinamicamente per ogni giro acc.curr._id = curr.total
    } else {
      acc[curr._id] = 0;
    }

   
    return acc
    }, {})

     const GenresReduced =  GenresCount.reduce((acc , curr ) => {
      if (curr.total != undefined) {
        acc[curr._id] = curr.total //equivale a mandare dinamicamente per ogni giro acc.curr._id = curr.total
    } else {
      acc[curr._id] = 0;
    }
    return acc
    }, {})

    console.log(GenresCount)
    StatResponse.number_of_categories = CategoriesCount;
    StatResponse.number_of_genres = GenresCount;
    return (res.status(200).json(StatResponse))
  } catch (e) {

    console.log(e.message)
    return( res.status(500).json({message:e.message}))
  }
}

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  deleteBook,
  updateBook,
  getNearBooks,
  getBooksOnShare,
  getCostants,
  getBooksStatistics,
  getNearbyBooks
};
