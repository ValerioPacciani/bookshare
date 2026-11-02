const RecieverModal = ({ onClose, isOpen, loanId, sendername, loanmethod, address, senderId }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 border rounded-2xl z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white flex flex-col gap-6 relative border rounded-2xl w-[60%] h-[40%]  items-center">
        <X
          onClick={() => onClose()}
          className="absolute top-0 right-0.5 cursor-pointer"
        ></X>
      </div>
      <div className="flex flex-row">
        <div className=" h-full">
            <p className="text-2xl font-bold">{sendername}</p>
            <p className="text-gray-700 font-medium ">{"The eachenge method chosen was : " + loanmethod}</p>
        </div>
            <div>
                <p className="text-2xl font-bold">{sendername}</p>
                <p>{"contacts : "}</p>
                <p>Contatti da prendere</p>
            </div>
      </div>
    </div>
  );
};

export default RecieverModal;
