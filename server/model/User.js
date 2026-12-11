//this is the scheme for mongodb

const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
  {
    display_name: {
      type: String,
      trim: true,
      default: this.name
    },
    surname: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    user_description: {
      type: String,
      required: false,
    },
    password: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
      required: false,
    },
    //Trustiness, si collega alle varie loan per il calcolo dell indice
    trust_index: {
      type:Number,
      default: 80,
      min: 0,
      max : 100,
    },

    //Link Esterni 
    external_links: {
      type : Map,
      of : String,
      default:{
        "instagram": "instagram.com",
        "facebook" : "facebook.com",
        "whatsapp" : "whatsapp.com",
        "telegram" : "telegram.com"
        
      },
      required: false,
    },
    
    //campi per le loan, per mantenere in memoria uno storico
    loans_sended:{
      type: Number,
      default : 0,
      min:[0],
      required: false

    },
    loans_recieved:{
      type: Number,
      default : 0,
      min:[0],
      required: false

    },
    loans_sended_completed:{
      type: Number,
      default : 0,
      min:[0],
      required: false

    },
    loans_recieved_completed:{
      type: Number,
      default : 0,
      min:[0],
      required: false

    },
    //gestione della geolocalizzazione, se questa flag è attiva allora posso updater le coordinate sul forntend
    geoSettingAuto : {
      type:Boolean,
      default : false,
      required : true

    },

    //gestione del profilo e delle impostazioni di visibilità, tutto a falso , tranne l'email
    profile_visibility: {
      loans : {type:Boolean,default:false}, //dati dei prestiti (richieste accettate o mandate etc..)
      books : {type:Boolean,default: false}, //statistiche dei libri (letti, non letti, tipi etc...)
      external_links: {type:Boolean,default:false} //connessioni aggiuntive
    },
    //formato GeoJson per la posizione, è standardizzato e permette di fare algoritmi di geolocalizzazione.
    location: {
      type: {
        type: "String",
        default: "Point",
        enum: ["Point"],
      },
      coordinates: {
        type: [Number], //longitude e latitude (x e y)
        default: [0, 0],
      },
    },
  },
  { timestamps: true }, //crea automaticamente campi createdAt e updatedAt, lo fa mongodb come secondo argomento
);

userSchema.index({ location: "2dsphere" }); //crea l'indece gerosphere per la posizione.

module.exports = mongoose.model("User", userSchema);
