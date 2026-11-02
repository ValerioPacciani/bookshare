import { useState } from "react";
import {MoveRight} from "lucide-react"
 
 
const WarningModal = ({isOpen,onClose}) => {
 
     if (!isOpen) return null;
    return(
    
    <div className="fixed inset-0 border rounded-2xl z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white flex flex-col gap-6 relative border rounded-2xl w-[60%] h-[40%]  items-center justify-center">

        <span>
            IF YOU INTEND TO CHANGE THIS YOU WILL HAVE A REDUCTION ON TRUST!
        </span>
        <button className="h-8 w-12 bg-red-700 rounded-2xl hover:bg-red-300"
        onClick={onClose}>
            ACCEPT
        </button>
    </div>
    </div>
    )
    
 }


const LoanCard = ({Sender, Reciever, Status}) => {
    const [openWarning,setOpenWarning] = useState(false)
   


return(
    <div>
    <div className="  flex flex-col relative shadow-xl justify-between mt-12 ml-12 w-96 h-75 border border-black rounded-2xl transition-all duration-300 ease-out bg-green-700 hover:-translate-y-2 hover:ring-2 hover:ring-green-500 ">
       <div className="flex flex-row min-h-37.5">
        <div className="w-24 h-24 m-2 border rounded-2xl ">
            <img></img>
        </div>
        <div className="flex flex-col my-3">
            <span>
                data
            </span>
        </div>

       </div>
       <svg className="absolute w-full h-full"
        viewBox="0 0 384 300"
        fill="none"
        stroke="currentColor"
        strokeWidth="1">

        <line x1={60} x2={300} y1={150} y2={150}/>
        <polyline points="280,160 300,150 280,140"/>

 
        </svg>
        <div className="flex flex-row-reverse">
            <div className="w-24 h-24 m-2 border rounded-2xl">
                <img>
                </img>
            </div>
        <div className="flex flex-col my-3">
            <span>
                data
            </span>

        </div>

        </div>
        </div>
    <button className="w-12 h-6 bg-blue-600 hover:bg-blue-300 border-2 rounded-2xl "
    onClick={() => setOpenWarning(true)}>
        Modify
    </button>
   
    
     <WarningModal isOpen= {openWarning} onClose= {() => setOpenWarning(false)}></WarningModal>
    </div>
)

}

export default LoanCard