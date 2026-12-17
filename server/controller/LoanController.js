const Book = require("../model/Book");
const Loan = require("../model/Loan");
const User = require("../model/User");

const getLoans = async (req, res) => {
  try {
    const sender = req.user._id; //lo prendo dal token del middleware di riconsocimento
    const loans = await Loan.find({
      senderId: sender,
    })
      .populate("senderId", "name email display_name avatar ")
      .populate("ownerId", "name email display_name avatar")
      .populate("bookId", "title author coverImage");
    return res.status(200).json(loans);
  } catch (error) {
    return res.status(500).json({ message: "server Error" });
  }
};

const createLoan = async (req, res) => {
  try {
    console.log("req.params.id:", req.params.id);
    const senderId = req.user._id; //l user di sessione
    const requestedBook = await Book.findById(req.params.id); //trovo il libro con l'id
    const ownerId = requestedBook.owner; // l'utente a cui arriva la loan
    if (!requestedBook) {
      console.log("libro non esistente");
      return res.status(404).json({ message: "id del libro non esistente" });
    } else {
      const ex = await Loan.findOne({
        senderId,
        ownerId,
        bookId: req.params.id,
      });
      if (ex) {
        // controllo duplicati
        console.log("richiesta gia presente");
        return res.status(400).json({ message: "la Richiesta è gia presente" });
      }
      console.log("req.params.id:", req.params.id);
      if (requestedBook.isOnShare) {
        //controllo se il libro è in richiesta

        await Loan.create({
          senderId,
          ownerId,
          bookId: req.params.id,
        });

        await User.updateOne(
          { _id: senderId }, //trovo il sender
          { $inc: { loans_sended: +1 } }, //incremento le loan inviate di 1
        );
        await User.updateOne(
          { _id: ownerId }, //trovo il destinatario
          { $inc: { loans_recieved: +1 } }, //incremento le loan ricevute di 1
        );
        await Book.updateOne(
          {_id : req.params.id},
          {$set: {locked : true} }
        )

        return res
          .status(200)
          .json({ message: "Richiesta di prestito creata con successo" });
      } else {
        return res
          .status(400)
          .json({
            message: "Il libro richiesto non è disponibile al prestito",
          });
      }
    }
  } catch (error) {
    console.log("Errore:", error.message);
    res.status(500).json({ Message: "Server Error" });
  }
};

const getLoansReceived = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const loansRecievied = await Loan.find({
      ownerId,
    })
      .populate("senderId", "name email display_name avatar ")
      .populate("ownerId", "name email display_name avatar")
      .populate("bookId", "title author coverImage");
    //populate is a mongodb function that returns the fields of the specidied link, so for expample if i ha have bookID i can return the title
    //The json will be {senderId: {_id : "dad231dsa1d, name:"Mario", email: "maririorossi@test.com"}}
    return res.status(200).json(loansRecievied);
  } catch (error) {
    console.log("Errore:", error.message);
    return res.status(500).json({ Message: "Server Error" });
  }
};

const UpdateEnd = async (req,res) => {
  try {
    const userId = req.user._id
    const loanId = req.params.id
    console.log("USERid",userId)
    console.log("LOANiD",loanId)
    const loan = await Loan.findById(loanId)
    if(!loan) {
      return res.status(400).json({message:"errore: loan id non presente"})
    }
    const isOwner = loan.ownerId.toString() === userId.toString();
    const isSender = loan.senderId.toString() === userId.toString();
    console.log("isOwner:",isOwner)
    console.log("isSender:",isSender)

    if(isOwner) {
      loan.senderDelivered = true;
    } else if (isSender) {
      loan.recieverTaken = true;

    } else
    { return res.status(400).json({message:"nessun utente presenta loan"})}

    const updatedLoan = await loan.save();
      
    //check per uguale se recieverTaken e senderDelivered
    if (updatedLoan.recieverTaken && updatedLoan.senderDelivered) {

      
      
      await Promise.all([
        User.findByIdAndUpdate(updatedLoan.senderId, {
          $inc: {
            trust_index: 20,
            loans_sended_completed: 1,
          },
        }),
        User.findByIdAndUpdate(updatedLoan.ownerId, {
          $inc: {
            trust_index: 20,
            loans_recieved_completed: 1,
          },
        }),
      ]);
      const updateBook = await Loan.findById(loanId).populate("bookId")
      updateBook.bookId.locked = false ; //aggiorno lo stato del libro, ora è libero e puo essere richiesto nuovamente
      await updateBook.bookId.save()
      
      await Loan.findByIdAndDelete(updatedLoan._id);

      return res.status(200).json({
        message: "loan completata, statistiche aggiornate e loan eliminata!",
        completed: true,
      });
    }

    return res.status(200).json({message:"loan aggiornata!"})
  } 
    catch (e) {
      return res.status(500).json({message: e.message})
    }


}

const updateLoanStatus = async (req, res) => {
  try {
    const acceptedStatus = ["accepted", "refused", "returned","senderDone","readyToShip"];
    const statusTo = req.body.status;
    const loanId = req.params.id;

    if (!acceptedStatus.includes(statusTo)) {
      return res.status(400).json({ message: "status non valido" });
    }
    if (statusTo ==="refused") {
      const updateBook = await Loan.findById(loanId).populate("bookId")
      updateBook.bookId.locked = false,
      await updateBook.bookId.save()
      
    }

    const loanUpdate = await Loan.findOneAndUpdate(
      { _id: loanId },
      { status: statusTo },
      { new: true }, //that's the return of the function, so i can return the new document
    );
    return res.status(200).json(loanUpdate);
  } catch (e) {
    return res.status(500).json({ message: "server error" });
    console.log("message:", e.error);
  }
};

const confirmLoan = async (req, res) => {
  const requestId = req.params.id;
  const userId = req.user._id;
  if (!requestId) {
    console.log(requestId, "  " + userId);
    return res.status(500).json({ message: "loan non trovata/indefinita" });
  }
  if (!userId) {
    console.log(requestId, "  " + userId);
    return res.status(500).json({ message: "utente non definito" });
  } else {
    try {
      //capisco chi ha lanciato la conferma dal frontend utilizzando req.user._id e confrontandolo con il valore all'interno della loan
      const loan = await Loan.findById(requestId);
      if (loan.ownerId.toString() === userId.toString()) {
        loan.confirmedByReciever = true;
        await loan.save();
      } else if (loan.senderId.toString() === userId.toString()) {
        loan.confirmedBySender = true;
        await loan.save();
      }
      if (loan.confirmedByReciever && loan.confirmedBySender) {
        loan.status = "returned";

        await User.updateOne(
          //update dell user, per mentenre in memoria le loan scambiate
          { _id: loan.ownerId },
          { $inc: { loans_recieved_completed: +1 } },
        );

        await User.updateOne(
          { _id: loan.senderId },
          { $inc: { loans_sended_completed: +1 } },
        );

        await loan.save();
        return res
          .status(200)
          .json({
            message:
              "loan aggiornata con successo, entrambi gli attori hanno confermato",
          });
      } else {
        return res
          .status(200)
          .json({ message: "loan aggiurnata con successo" });
      }
    } catch (e) {
      console.log(e.mes);
      return res.status(500).json({ message: e.message });
    }
  }
};

const deleteLoan = async (req, res) => {
  try {
    const requestId = req.params.id;
    if (!requestId) {
      return res
        .status(400)
        .json({ message: "Id della richiesta non esistente" });
    }
    const updateBook = await Loan.findById(requestId).populate("bookId")
      updateBook.bookId.locked = false ; //aggiorno lo stato del libro, ora è libero e puo essere richiesto nuovamente
      await updateBook.bookId.save()
    const delLoan = await Loan.findOneAndDelete({
      _id: requestId,
    });
    return res.status(200).json(delLoan);
  } catch (e) {
    console.log("message:", e.error);
    return res.status(500).json({ message: "server error" });
  }
};
const UpdateAddress = async (req, res) => {
  try {
    const loanId = req.params.id;
    const newAddress = req.body.address;

    const update = await Loan.findByIdAndUpdate(
      loanId,
      { sender_address: newAddress },
      { new: true },
    );
    return res.status(200).json({message: "loan aggiornata"})
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
};
const UpdateMethod = async (req, res) => {
  try {
    const loanId = req.params.id;

    const newMethod = req.body.method;
    

    const updatedLoan = await Loan.findByIdAndUpdate(
      loanId,
      {
        decided_shipping_method : newMethod,
      },
      { new: true },
    );

    return res.status(200).json({messagge: "loan Aggiornata!"})
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({ messagge: e.message });
  }
};

module.exports = {
  getLoans,
  createLoan,
  getLoansReceived,
  updateLoanStatus,
  deleteLoan,
  confirmLoan,
  UpdateMethod,
  UpdateAddress,
  UpdateEnd
};
