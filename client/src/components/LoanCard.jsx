import { useState } from "react";
import { MoveRight, X } from "lucide-react";
import axiosClient from "../api/axiosConfig";

//TODO gestisce il bottone per la conferma
//TODO sistema la parte prima, per evitare un collasso troppo grande (ovvero massimo 3 schede alla volta)

function HoverItem({ text, onHover, children }) { //funzione per la gestione dei tooltip nei vari casi dei bottoni
  return (
    <div
      onMouseEnter={() => onHover(text)}
      onMouseLeave={() => onHover("")}
    >
      {children}
    </div>
  );
}



const WarningModal = ({ isOpen, onClose,loanId,type}) => {

  const deleteLoan = async() => {
    try {
      const resp = axiosClient.delete("/api/loans/delete/" + loanId)
      const trustRed = axiosClient.put("/api/user/update/trust_index" ,{amount : -20 })
      onClose()
    } catch(e) {
      console.log(e.response.data.message)
    } 


  }





  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 border rounded-2xl z-50 flex items-center justify-center bg-black/50">
      <div className=" bg-white flex flex-col p-8 gap-6 relative border rounded-2xl min-w-[60%] min-h-[30%]  items-center justify-center">
        <X
          onClick={() => onClose()}
          className="absolute top-0 right-0.5 cursor-pointer"
        ></X>
         
        <span className="text-4xl font-bold text-red-500">
            Attention
        </span>


        <span className="text-xl ">
          IF YOU INTEND TO DELETE YOUR PART OF THE LOAN ,YOU WILL HAVE A REDUCTION ON TRUST!
        </span>

        
        
        <button
          className="min-h-8 min-w-12 p-2 cursor-pointer bg-red-700 rounded-2xl hover:bg-red-300"
          
          onClick={() => deleteLoan(loanId)}
        >
          ACCEPT
        </button>
   
      </div>
    </div>
  );
};

const LoanCard = ({ Sender, Reciever, Shipping, Book,id, rec, sen,confirmedByRec, confirmedByBookSender, reFetch}) => {
  
  const handleRecieverTookBook = async () => {
    //se l utente ha ricevuto il libro
    try {
      const resp = await axiosClient.put("api/loans/update/end_status/" + id) 
      reFetch()
    } catch (e) {
      console.log(e.message)
    }

  }
  const handleSenderSenBook = async () => {
      try {
      const resp = await axiosClient.put("api/loans/update/end_status/" + id) 
      reFetch()
    } catch (e) {
      console.log(e.message)
    }

  }


  const [openWarning, setOpenWarning] = useState(false);
  const [spiegazione, setSpiegazione] = useState(""); //gestione tooltip

  return (
    
      <div className = "flex flex-col bg-white border-black gap-10 border rounded-xl">
        <div className ="flex flex-row itmes-center justify-between gap-6 p-2">
          <div className =" flex flex-col items-center justify-center gap-2">
          <img src={Sender?.avatar} className="h-30 w-30 border-2 border-black rounded-xl overflow-hidden"/>
          <span className="font-bold">
            {(Sender.username) ? Sender.username : Sender.name}
          </span>
          </div>
          <svg className =" w-60 h-30" 
          viewBox = "0 0 240 120"
          fill = "none"
          stroke ="black"
          strokeWidth = "2">
          <line x1 = "2" y1 ="60" x2 ="238" y2 ="60"/>
          {(() =>{
            if (sen) {
            return <polyline points ="  10,55 0,60 10,65"/>
            } else if (rec) {
               return <polyline points ="  230,55 238,60 230,65"/>
            }
          }
          )()}
          
          
          </svg>
          <div className =" flex flex-col items-center justify-center gap-2">
          <img src={Reciever?.avatar} className="h-30 w-30 border-2 border-black rounded-xl overflow-hidden"/>
           <span className="font-bold">
            {(Reciever.username) ? Reciever.username : Reciever.name}
          </span>
          </div>
        </div>

        <div className ="flex flex-row itmes-center  gap-6 p-2">
          <img src={Book?.coverImage} className= "h-50 w-30"/>
          <div className ="flex flex-col  gap-2">
            <span className="font-bold">{Book?.title}</span>
            <span className="text-sm">{Book?.author}</span>
            <span className ="text-green-400">{Shipping}</span>
            <div className ="flex flex-col gap-4 items-center justify-center">
            {(() => {
  // Caso 1: Utente è SENDER (ha inviato il libro -> aggiorna senderDelivered)
  if (sen) {
    if (confirmedByBookSender) {
      return (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            disabled
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Sent confirmed
          </button>
          <span className="text-xs text-zinc-500">
            Waiting for receiver confirmation
          </span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSenderSenBook}
          className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          I sent the book
        </button>
        <button
          type="button"
          onClick={() => setOpenWarning(true)}
          className="cursor-pointer rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
        >
          Delete
        </button>
      </div>
    );
  }

  // Caso 2: Utente è RECIEVER (deve ricevere il libro -> aggiorna recieverTaken)
  if (rec) {
    if (confirmedByRec) {
      return (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            disabled
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Received confirmed
          </button>
          <span className="text-xs text-zinc-500">
            Waiting for sender confirmation
          </span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleRecieverTookBook}
          className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          I received the book
        </button>
        <button
          type="button"
          onClick={() => setOpenWarning(true)}
          className="cursor-pointer rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
        >
          Delete
        </button>
      </div>
    );
  }

  return null;
  })()} 
            <p className="mt-3 text-sm text-zinc-400">{spiegazione}</p>
             

           

            </div>

          </div>
        </div>
        

      <WarningModal 
        loanId={id}
        isOpen={openWarning}
        onClose={() => setOpenWarning(false)}
      ></WarningModal>
  </div>
  );
};

export default LoanCard;
