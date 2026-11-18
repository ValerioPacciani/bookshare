import { X } from "lucide-react";
import { useEffect, useState } from "react";
import axiosClient from "../api/axiosConfig";

const SenderConfirmModal = ({ isOpen, onClose, LoanId }) => {
  const [leftTime, setLeftTime] = useState(5);
  const [ready, setReady] = useState(false);

    const HandleDelete = async() => {
      try {
        const resp = await axiosClient.delete("/api/loans/delete/" + LoanId._id)
        const index_response = await axiosClient.put("/api/user/update/trust_index", {amount : -10})
        console.log(resp.data)
        console.log(index_response.data)
        onClose();
      } catch (e) {
        console.log(e.message)
      }
    }



    const HandleAccept = async() => {
      try {
      const resp = await axiosClient.put("/api/loans/update/" + LoanId._id, {status:"readyToShip"})
      
      console.log(resp.data)
      onClose();
      } catch (e)
      {
        console.log(e.message)
      }

    }



  useEffect(() => {
    //Resetto per l'apertura
    setLeftTime(5);
    setReady(false);

    const timer = setInterval(() => {
      setLeftTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setReady(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 border rounded-2xl z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white flex flex-col gap-6 relative border rounded-2xl w-[60%] h-[40%]  items-center justify-evenly">
        <X
          onClick={() => onClose()}
          className="absolute top-0 right-0.5 cursor-pointer"
        ></X>
        <div className="mt-4">
          <span className="text-2xl font-bold">
            {LoanId.ownerId?.name} has chosen
          </span>
          <span className="text-2xl font-bold text-green-600">
            {" "}
            {LoanId.decided_shipping_method}
          </span>
        </div>
        <div className="flex flex-row items-center justify-evenly w-full">
          <div className="group flex flex-row items-center gap-1">
            <button
              onClick={() => HandleDelete()}
              disabled={!ready}
              className={`  h-12 w-24 rounded-2xl font-bold text-black ${ready ? " bg-red-500 hover:bg-red-800 cursor-pointer  hover:text-white" : " bg-gray-600 cursor-not-allowed"}`}
            >
              {ready ? "Delete" : `${leftTime}`}
            </button>
            <span className="border-dotted border-red-500 border rounded-xl text-red-600 text-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible ransition-all duration-200">
              Deleting this loan will reduce your trustiness score
            </span>
          </div>
          <button
          onClick={() => HandleAccept()}
          className="bg-green-500 h-12 w-24 rounded-2xl text-black font-bold  hover:bg-green-800 cursor-pointer hover:text-white">
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};

export default SenderConfirmModal;
