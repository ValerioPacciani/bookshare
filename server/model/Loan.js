const mongoose = require("mongoose");
const loanSchema = new mongoose.Schema(
  {
    confirmedByReciever: {
      type: Boolean,
      required: true,
      default: false,
    },
    confirmedBySender: {
      type: Boolean,
      required: true,
      default: false,
    },
    senderDelivered: {
      type: Boolean,
      required : true,
      default : false
    },
    recieverTaken: {
      type: Boolean,
      required : true,
      default : false
    },

    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "refused", "returned", "senderDone","readyToShip"],
      default: "pending",
      required: true,
    },

    decided_shipping_method : {
      type : String,
      enum : ["shipping","bookcrossing","encounter"],
      default :"encounter",
    },

    sender_address : {
      type:String,
      validate: {
      validator: function(value) { 
        if (this.decided_shipping_method === "shipping") {
          return value && value.trim().length > 0; //controlla se questo è vero (ovvero value deve esistere e deve essere piu lungo di 1 senza spazi)
        } 
        if (!value || value.trim === "") { //qui non importa, tanto non serve, ritorna dempre true
          return true;
        }
        return true;

    }
  }
  },
},
    {timestamps: true}
  
);

module.exports = mongoose.model("Loan", loanSchema);
