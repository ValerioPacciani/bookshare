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

const LoanCard = ({ Sender, Reciever, Shipping, Book,id, rec, sen,confirmedByRec, confirmedBySen}) => {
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
          <polyline points ="  230,55 238,60 230,65"/>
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
            //TODO sti bottoni e il modo in cui li renderezzo,il backend è pronto
            {(() => {
              if (rec && !confirmedBySen) {
                return (
                <HoverItem text="The sender did not confirm his Send yet!" onHover={setSpiegazione}>
                 <button 
                 className=" disabled p-2 bg-green-500  rounded-2xl text-black font-bold  hover:bg-green-800 cursor-not-allowed hover:text-white">
                 I received the book
                </button>
                </HoverItem>
                )
              } else if (sen && !confirmedBySen) {
                return (
                 <button 
                 className="  p-2 bg-green-500  rounded-2xl text-black font-bold  hover:bg-green-800 cursor-pointer hover:text-white">
                 I sent the book  
                </button>
                )
              } else if (rec && confirmedBySen) {
                <button 
                 className=" p-2 bg-green-500  rounded-2xl text-black font-bold  hover:bg-green-800 cursor-pointer hover:text-white">
                 I received the book
                </button>
              } else if( sen && confirmedBySen) {
                <button 
                 className=" p-2 bg-green-500  rounded-2xl text-black font-bold  hover:bg-green-800 cursor-pointer hover:text-white">
                 I sent the book
                </button>
              }
              
              
              





            })} 
            <p className="mt-3 text-sm text-zinc-400">{spiegazione}</p>
             

            { sen ? (
              <button
              onClick = {() => setOpenWarning(true)} 
              className="p-2 bg-red-500  rounded-2xl text-black font-bold  hover:bg-red-800 cursor-pointer hover:text-white">
                Delete
              </button>)
             : (
             <div>
              </div>
             )
              }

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
