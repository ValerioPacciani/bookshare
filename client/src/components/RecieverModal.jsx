import { X, Truck, MapPin, Signpost,MapPinHouse } from "lucide-react";
import { useRef } from "react";
import { useState } from "react";
import axiosClient from "../api/axiosConfig";

//THIS WILL BE THE MODAL THAT THE SENDER WILL VISUALIZE WHEN HE CLICKS ON CONFIRM; SO HE CAN CHOOSE BETWEEN GIVING HIS ADDRESS OR FOUND IN PERSON

//Invio al backend la scelta dell utente

const RecieverModal = ({ isOpen, onClose, loanId, endLoan }) => {
  //Modal dell'indirizzo
  const[isOpenAddress,setIsOpenAddress] = useState(false)
  

  const[newMethod, setNewMethod] = useState("")
  

  const HandleClick = async (method) => {
    setNewMethod(method)
    console.log("ID passato al modale:", loanId)
    try {
      const resp = await axiosClient.put("/api/loans/update_method/" + loanId, {method})
      const respA = await axiosClient.put("/api/loans/update/" + loanId, {status : "accepted"})
      console.log("seconda chimata tornata", respA.data)

      onClose();
      endLoan(true)
     
      

    } catch (e) {
      console.log(e.message)
    }
    
  }



console.log(newMethod)


  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 border rounded-2xl z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white flex flex-col gap-6 relative border rounded-2xl w-[60%] h-[40%]  items-center">
        <X
          onClick={() => onClose()}
          className="absolute top-0 right-0.5 cursor-pointer"
        ></X>
        <div className="text-center pr-6">
          <h3 className="text-xl font-semibold text-gray-800">
            Choose how to share the book
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Select your preferred delivery method for this exchange.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Opzione 1: Spedizione */}
          <div
            onClick={() => {
             HandleClick("shipping")
           
            }}
            className="group cursor-pointer border-2 border-gray-200 rounded-2xl p-5 flex flex-col justify-between hover:border-blue-500 hover:bg-blue-50/50 transition-all duration-200 shadow-xs hover:shadow-md"
          >
           
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Truck className="w-6 h-6" />
              </div>
              <span className="font-semibold text-gray-800">By Address</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              The sender will ship the book to you. You will cover the shipping
              costs.
            </p>
          </div>
        
          {/* Opzione 2: Incontro */}
          <div
            onClick={() => {
              HandleClick("encounter")
             
              
               
            }}
            className="group cursor-pointer border-2 border-gray-200 rounded-2xl p-5 flex flex-col justify-between hover:border-emerald-500 hover:bg-emerald-50/50 transition-all duration-200 shadow-xs hover:shadow-md"
          >
            
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <MapPin className="w-6 h-6" />
              </div>
              <span className="font-semibold text-gray-800">By Encounter</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Meet up in person to exchange the book hand-to-hand at a agreed
              location.
            </p>
          </div>
        </div>
        {/* opzione 3: Lascialo in un punto*/}
        <div
          onClick={() => {
            HandleClick("bookcrossing")
             
          }}
          className="group cursor-pointer border-2 border-gray-200 rounded-2xl
          p-5 flex flex-col justify-between hover:border-red-500
          hover:bg-red-50/50 transition-all duration-200 shadow-xs
          hover:shadow-md"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-red-100 text-red-600 group-hover:bg-ered-600 group-hover:text-white transition-colors">
              <Signpost className="w-6 h-6" />
            </div>
            <span className="font-semibold text-gray-800">Bookcrossing</span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
           The owner will leave the book at a public bookcrossing point, and you will go pick it up there
          </p>
        </div>
      </div>
    </div>
  );
};

export default RecieverModal;

