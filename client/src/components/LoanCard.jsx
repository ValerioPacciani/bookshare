import { useState } from "react";
import { MoveRight, X } from "lucide-react";


const WarningModal = ({ isOpen, onClose }) => {

    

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
          onClick={onClose}
        >
          ACCEPT
        </button>
   
      </div>
    </div>
  );
};

const LoanCard = ({ Sender, Reciever, Shipping, Book }) => {
  const [openWarning, setOpenWarning] = useState(false);

  return (
    <div >
      <div className="  relative flex flex-col  shadow-xl justify-between mt-12 ml-12 w-96 h-75 border border-black rounded-2xl transition-all duration-300 ease-out bg-green-700 hover:-translate-y-2 hover:ring-2 hover:ring-green-500 ">
        <div className="flex flex-row min-h-37.5">
          <div className="w-24 h-24 m-2 border rounded-2xl overflow-hidden ">
            <img src={Sender?.avatar}></img>
          </div>
          <div className="flex flex-col my-3">
            <span className="font-bold text-xl">{Sender?.name}</span>
            <span>{Sender?.email}</span>
            <span>{Book}</span>
          </div>
        </div>
        <svg
          className="absolute w-full h-full"
          viewBox="0 0 384 300"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <line x1={60} x2={300} y1={150} y2={150} />
          <polyline points="280,160 300,150 280,140" />
        </svg>
        <div className="flex flex-row-reverse">
          <div className="w-24 h-24 m-2 border rounded-2xl overflow-hidden">
            <img src={Reciever?.avatar}></img>
          </div>
          <div className="flex flex-col my-3">
            <span className="font-bold text-xl">{Reciever?.name}</span>
            <span>{Reciever?.email}</span>
            <span>{Book}</span>
          </div>
          

          <button
            className=" z-100 p-2 absolute top-1/2 -translate-1/2 left-1/3 min-w-12 min-h-6 bg-red-400 hover:bg-red-200 border-2 rounded-2xl cursor-pointer "
            onClick={() => setOpenWarning(true)}
          >
            Delete
          </button>
        </div>
        <div className="z-50 h-12 w-12 absolute  -translate-x-1/2 -translate-y-1/2  top-1/2 left-1/2">
            <span className="text-xl font-bold">
                 {Shipping}
            </span>
        </div>
      </div>

      <WarningModal
        isOpen={openWarning}
        onClose={() => setOpenWarning(false)}
      ></WarningModal>
    </div>
  );
};

export default LoanCard;
