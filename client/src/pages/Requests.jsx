import { useEffect, useState } from "react";
import axiosClient from "../api/axiosConfig";
import Navbar from "../components/Navbar";
import { Trash2, Check, PackageCheck, ChevronDown, X } from "lucide-react";
import SenderConfirmModal from "../components/SenderConfirmModal";
import RecieverModal from "../components/RecieverModal";
import { useNavigate } from "react-router-dom";


//TODO nella parte di Reciever Modal , il modal si apre e si chiude instantamente
const Requests = () => {
  //Navigazione

  const navigate = useNavigate();

  //gestione frontend
  const [sendDropdownStatus, updateSendDropdownStatus] = useState(false);
  const [sendDropArrow, rotateSendDropArrow] = useState(false);


  const [loanClicked,setLoanClicked] = useState(null)
  const [recieverLoanClicked,setRecieverLoanClicked] = useState(null)
 

  const [arrivedDropdownStatus, updateArrivedDropdownStatus] = useState(false);
  const [arrivedDropArrow, rotateArrivedDropArrow] = useState(false);

  //GestioneModali
  const [senderConfirmModalOpen, setSenderConfirmModalOpen] = useState(false);
  const [recieverModalOpen, setRecieverModalOpen] = useState(false);

  const [endLoan, setEndLoan] = useState(false);

  const handleSendDropdown = () => {
    updateSendDropdownStatus((prev) => !prev);
    rotateSendDropArrow((prev) => !prev);
    //console.log(sendDropdownStatus)
  };

  const handleArrivedDropdown = () => {
    updateArrivedDropdownStatus((prev) => !prev);
    rotateArrivedDropArrow((prev) => !prev);
    //console.log(sendDropdownStatus)
  };

  //gestione dati
  const [sendRequests, setSendRequests] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [buttonclicked, setButtonClicked] = useState(false); //aggiornamento della pagina , lo chiamo dopo i fetch

  //Filtri sull array generale delle richieste, questo è per mostrare solo quelle giuste nelle varie sezioni
  const [incomingAccepted, setIncomingAccepted] = useState([]);
  const [incomingRefused, setIncomingRefused] = useState([]);
  const [incomingPending, setIncomingPending] = useState([]);

  const [sendPending, setSendPending] = useState([]);
  const [sendRefused, setSendRefused] = useState([]);
  const [sendAccepted, setSendAccepted] = useState([]);

  //Funzioni Di cancellazione (solo frontend)

  const handleCancelRequest = (id) => {
    //console.log(sendRefused)
    //console.log(id)

    const index = sendRefused.findIndex((loan) => loan._id === id); //prendo l'id
    if (
      index !== -1
    ) //questo succede solo se FindIndex trova qualcosa (altrimenti ritorna -1)
    {
      const updatedArr = sendRefused.filter((loan) => loan._id !== id); //filtro, prendendo tutti i loan che hanno _id != id
      setSendRefused(updatedArr);

      const hiddenIds = JSON.parse(
        localStorage.getItem("hiddenLoansSended") || "[]",
      ); //salvo le prefernze nel localStorage, cosi non le perdo al ricarico

      hiddenIds.push(id); //pusho il nuovo id nella mia "blacklist"
      localStorage.setItem("hiddenLoansSended", JSON.stringify(hiddenIds)); //lo creo
    }

    console.log(index);
  };

  const handleCancelRequestIncoming = (id) => {
    //console.log(sendRefused)
    //console.log(id)

    const index = incomingRefused.findIndex((loan) => loan._id === id); //prendo l'id
    if (
      index !== -1
    ) //questo succede solo se FindIndex trova qualcosa (altrimenti ritorna -1)
    {
      const updatedArr = incomingRefused.filter((loan) => loan._id !== id); //filtro, prendendo tutti i loan che hanno _id != id
      setIncomingRefused(updatedArr);

      const hiddenIds = JSON.parse(
        localStorage.getItem("hiddenLoansIncoming") || "[]",
      ); //salvo le prefernze nel localStorage, cosi non le perdo al ricarico

      hiddenIds.push(id); //pusho il nuovo id nella mia "blacklist"
      localStorage.setItem("hiddenLoansIncoming", JSON.stringify(hiddenIds)); //lo creo
    }

    console.log(index);
  };

  async function confirmLoan(requestId) {
    try {
      const resp = await axiosClient.put("/api/loans/confirm/" + requestId);
      setButtonClicked((prev) => !prev);
    } catch (e) {
      console.log(e.error);
    }
  }

  async function updateLoanRequest(requestId, statusTo) {
    try {
      const resp = await axiosClient.put("/api/loans/update/" + requestId, {
        status: statusTo,
      });
      setButtonClicked((prev) => !prev);
    } catch (e) {
      console.log("errore nell aggiornamento della richiesta");
    }
  }

  async function fetchreq() {
    const resps = await axiosClient.get("/api/loans/");
    const respi = await axiosClient.get("/api/loans/recevied");

    const sendedHiddenIds = JSON.parse(
      localStorage.getItem("hiddenLoansSended") || "[]",
    ); //prendo la bleclist delle id nascoste dal localstorage
    const incomingHiddenIds = JSON.parse(
      localStorage.getItem("hiddenLoansIncoming") || "[]",
    );
    const sendRequests = resps.data;
    const incomingRequests = respi.data;

    //FILTRI DELLE LOAN

    setIncomingAccepted(
      incomingRequests.filter(
        (loan) => loan.status === "accepted" || loan.status === "returned",
      ),
    );

    setIncomingRefused(
      incomingRequests
        .filter((loan) => loan.status === "refused")
        .filter((loan) => !incomingHiddenIds.includes(loan._id)),
    );

    //Il reciever prende la richiesta in pending --> status === pending
    setIncomingPending(
      incomingRequests.filter((loan) => loan.status === "pending"),
    );

    //quando mando la richieste e sto in attesa del reciever --> status === pending
    setSendPending(sendRequests.filter((loan) => loan.status === "pending"));
    setSendRefused(
      sendRequests
        .filter((loan) => loan.status === "refused")
        .filter((loan) => !sendedHiddenIds.includes(loan._id)),
    ); //filtro anche nel caso non deve includere la bleclost
    setSendAccepted(
      sendRequests.filter(
        (loan) =>
          loan.status === "accepted" ||
          loan.status === "returned" ||
          loan.status === "senderDone"||
          loan.status === "readyToShip"
      ),
    );
  }

  useEffect(() => {
    fetchreq();
  }, [buttonclicked]);
  console.log("loan salvata? : ", endLoan);
  console.log("richieste mandate: ", sendAccepted);
  console.log("richieste in arrivo: ", incomingRequests);
  //console.log("status first:",sendAccepted[1].loan.status )

  return (
    <div>
      <Navbar></Navbar>

      <div>
        <div className="flex flex-row gap-3 items-center justify-center">
          <div className="flex-1 h-0.5 bg-linear-to-r from-transparent via-slate-300 to-slate-400 dark:via-slate-700 dark:to-slate-600"></div>

          <button
            className="group gap-3 flex flex-row items-center justify-center px-6 mx-6 py-3  mt-4"
            onClick={handleSendDropdown}
          >
            <span className="text-3xl">REQUESTS SENT</span>

            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-400 group-hover:bg-slate-200 transition-colors duration-200">
              <ChevronDown
                className={`w-5 h-5 text-slate-600 dark:text-slate-300 transition-transform duration-500 ease-in-out ${
                  sendDropArrow ? "rotate-180" : "rotate-0"
                }`}
              />
            </div>
          </button>
          <div className="flex-1 h-0.5 bg-linear-to-l from-transparent via-slate-300 to-slate-400 dark:via-slate-700 dark:to-slate-600"></div>
        </div>
      </div>

      <div
        className={` border rounded-2xl overflow-hidden transition-all duration-500 ease-in-out ${
          sendDropdownStatus ? "max-h-screen opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-4">
          <span className="mt-2 text-xl "> Pending </span>
          {sendPending.length > 0 ? (
            sendPending.map((sendrequest) => (
              <div
                className="w-[95%] p-2 mx-3 bg-slate-200 border rounded-2xl border-slate-900 grid grid-cols-4 justify-around items-center"
                key={sendrequest._id}
              >
                <div>
                  <p>To {sendrequest.ownerId.name} </p>
                </div>

                <div className="">
                  <p> You asked "{sendrequest.bookId.title}"</p>
                </div>

                <div>
                  <p>waiting...</p>
                </div>

                <div className="flex flex-row gap-6">
                  <button
                    onClick={() =>
                      updateLoanRequest(sendrequest._id, "refused")
                    }
                    className="flex items-center pr-3 bg-red-400 border border-red-900 rounded-md p-1 text-sm font-light text-red-800"
                  >
                    {" "}
                    <Trash2></Trash2>Delete
                  </button>
                </div>
              </div>
            ))
          ) : (
            //messaggio di fallback se non ci sono elementi
            <span>NO REQUESTS SENT YET</span>
          )}
        </div>

        <div className="flex flex-col items-center justify-center gap-4">
          <span className="mt-2 text-xl ">Deleted</span>

          {sendRefused.length > 0 ? (
            sendRefused.map((sendrefrequest) => (
              <div
                className=" relative w-[95%] p-2 m-1 bg-red-300 border rounded-2xl border-slate-900 grid grid-cols-4 justify-around items-center"
                key={sendrefrequest._id}
              >
                <button
                  onClick={() => handleCancelRequest(sendrefrequest._id)}
                  className="absolute right-[1%] top-[0.5%]"
                >
                  <X className="w-5 h-5"></X>
                </button>
                <div>
                  <p>To {sendrefrequest.ownerId.name} </p>
                </div>

                <div>
                  <p>You Asked :"{sendrefrequest.bookId.title}"</p>
                </div>
                <div>
                  <p>
                    Deleted:{" "}
                    {new Date(sendrefrequest.updatedAt).toLocaleDateString(
                      "it-IT",
                    )}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <span>NO REQUEST DELETED YET</span>
          )}
        </div>

        <div className="flex flex-col items-center justify-center gap-4">
          <span className="mt-2 text-xl">Accepted</span>
          {sendAccepted.length > 0 ? (
            sendAccepted.map((sendaccrequest) => (
              
              <div
                className="w-[95%] p-2 m-1 bg-green-300 border rounded-2xl border-slate-900 grid grid-cols-4 justify-around items-center"
                key={sendaccrequest._id}
              >
                <div>
                  <p>To {sendaccrequest.ownerId.name} </p>
                </div>

                <div>
                  <p>The book :"{sendaccrequest.bookId.title}"</p>
                </div>
                <div>
                  <p>
                    Accepted:{" "}
                    {new Date(sendaccrequest.updatedAt).toLocaleDateString(
                      "it-IT",
                    )}
                  </p>
                </div>
                <div>
                  {(() => {
                    if (sendaccrequest.status !== "readyToShip" ) {
                      console.log("status:", sendaccrequest.status);
                      
                      return (
                        <div className=" flex flex-row justify-center items-center gap-2">
                          <span>
                            {" "}
                            {sendaccrequest.ownerId.name} has chosen{" "}
                            {sendaccrequest.decided_shipping_method}
                          </span>
                          <button
                            onClick={() => { setLoanClicked(sendaccrequest);setSenderConfirmModalOpen(true)}}
                            className="flex items-center  gap-1 bg-blue-400 border border-blue-900 rounded-md p-1 text-sm font-light text-blue-800 cursor-pointer"
                          >
                            <PackageCheck></PackageCheck>
                            Confirm
                          </button>
                        </div>
                      );
                    }
                    else {
                      return(
                        <div className=" flex flex-row justify-center items-center gap-2">
                         
                          <button 
                          onClick={() => {navigate("/pending")}}
                          className="p-1 flex flex-row items-center justify-center cursor-pointer h-10 w-24 bg-blue-500 border rounded-xl border-black hover:bg-blue-300">
                            
                            Check more
                
                          </button>
                        </div>
                      );
                      
                    }
                  })()}
                </div>
              
              </div>
            ))
          ) : (
            <span>NO REQUESTS ACCEPTED YET</span>
          )}
        </div>
        <SenderConfirmModal
          isOpen={senderConfirmModalOpen && loanClicked !== null}
          onClose={() => {
            setLoanClicked(null); //restore del id della loan (per estire le altre)
            setSenderConfirmModalOpen(false); // open
            setButtonClicked((prev) => !prev) //aggiornamento della pagine e render dei dati dal server
          }}
          LoanId={loanClicked}
        ></SenderConfirmModal>
      </div>

      {/* RICHIESTE IN ARRIVO */}

      <div>
        <div>
          <div className="flex flex-row gap-3 items-center justify-center">
            <div className="flex-1 h-0.5 bg-linear-to-r from-transparent via-slate-300 to-slate-400 dark:via-slate-700 dark:to-slate-600"></div>

            <button
              className="group gap-3 flex flex-row items-center justify-center px-6 mx-6 py-3  mt-4"
              onClick={handleArrivedDropdown}
            >
              <span className="text-3xl">REQUESTS ARRIVED</span>

              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-400 group-hover:bg-slate-200 transition-colors duration-200">
                <ChevronDown
                  className={`w-5 h-5 text-slate-600 dark:text-slate-300 transition-transform duration-500 ease-in-out ${
                    arrivedDropArrow ? "rotate-180" : "rotate-0"
                  }`}
                />
              </div>
            </button>
            <div className="flex-1 h-0.5 bg-linear-to-l from-transparent via-slate-300 to-slate-400 dark:via-slate-700 dark:to-slate-600"></div>
          </div>
        </div>

        <div
          className={` border rounded-2xl overflow-hidden transition-all duration-500 ease-in-out ${
            arrivedDropdownStatus
              ? "max-h-screen opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          <div className="flex flex-col items-center justify-center gap-4">
            <span className="mt-2 text-xl ">Incoming</span>
            {incomingPending.length > 0 ? (
              incomingPending.map((increquest) => (
                <div
                  className="p-2 m-1 bg-slate-200 border rounded-2xl border-slate-900 grid grid-cols-4 justify-around items-center w-[95%]"
                  key={increquest._id}
                >
                  <div>
                    <p>From {increquest.senderId.name} </p>
                  </div>

                  <div className="col-span-2">
                    <p>Asking : "{increquest.bookId?.title}"</p>
                  </div>
                  <div className="flex flex-row gap-6">
                    <button
                      onClick={() => {
                        setRecieverLoanClicked(increquest)
                        setRecieverModalOpen(true);

                        updateLoanRequest(increquest._id, "accepted");
                       
                      }}
                      className="flex items-center pr-3 bg-green-400 border border-green-900 rounded-md p-1 text-sm text-green-800 font-light"
                    >
                      <Check></Check>
                      Accept
                    </button>
                    <button
                      onClick={() =>
                        updateLoanRequest(increquest._id, "refused")
                      }
                      className="flex items-center pr-3 bg-red-400 border border-red-900 rounded-md p-1 text-sm font-light text-red-800"
                    >
                      {" "}
                      <Trash2></Trash2>Refuse
                    </button>
                  </div>
                 
                </div>
              ))
            ) : (
              <span>NO INCOMING REQUEST YET</span>
            )}
             <RecieverModal
                    isOpen={recieverModalOpen}
                    onClose={() => setRecieverModalOpen(false)}
                    loanId={recieverLoanClicked?._id  }
                    endLoan={setEndLoan}
                  ></RecieverModal>
          </div>

          <div className="flex flex-col items-center justify-center gap-4">
            <span className="mt-2 text-xl ">Refused</span>

            {incomingRefused.length > 0 ? (
              incomingRefused.map((refrequest) => (
                <div
                  className="relative p-2 m-1 bg-red-300 border rounded-2xl border-slate-900 grid grid-cols-4 justify-around items-center w-[95%]"
                  key={refrequest._id}
                >
                  <button
                    onClick={() => handleCancelRequestIncoming(refrequest._id)}
                    className="absolute right-[1%] top-[0.5%]"
                  >
                    <X className="w-5 h-5"></X>
                  </button>
                  <div>
                    <p>From {refrequest.senderId.name} </p>
                  </div>

                  <div>
                    <p>The book :"{refrequest.bookId.title}"</p>
                  </div>
                  <div>
                    <p>
                      Deleted :
                      {new Date(refrequest.updatedAt).toLocaleDateString(
                        "it-IT",
                      )}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <span>NO REFUSED REQUESTS YET</span>
            )}
          </div>

          <div className="flex flex-col items-center justify-center gap-4">
            <span className="mt-2 text-xl ">Accepted</span>

            {incomingAccepted.length > 0 ? (
              incomingAccepted.map((accrequest) => (
                <div
                  className="p-2 m-1 bg-green-300 border rounded-2xl border-slate-900 grid grid-cols-4 justify-around items-center w-[95%] "
                  key={accrequest._id}
                >
                  <div>
                    <p>From {accrequest.senderId.name} </p>
                  </div>

                  <div>
                    <p>The Book:"{accrequest.bookId.title}"</p>
                  </div>
                  <div>
                    <p>
                      Accepted:{" "}
                      {new Date(accrequest.updatedAt).toLocaleDateString(
                        "it-IT",
                      )}
                    </p>
                  </div>
                  <div>
                    {(() => {
                      if (!accrequest.confirmedBySender) {
                        return (
                          <p>
                            You accepted this request, wait for{" "}
                            {accrequest.senderId.name}
                          </p>
                        );
                      }
                      if (
                        !accrequest.confirmedByReciever &&
                        accrequest.confirmedBySender
                      ) {
                        return (
                          <button
                            onClick={() => {confirmLoan(accrequest?._id)}}
                            className="flex items-center  gap-1 bg-blue-400 border border-blue-900 rounded-md p-1 text-sm font-light text-blue-800"
                          >
                            <PackageCheck></PackageCheck>
                            Confirm
                          </button>
                        );
                      }
                    })()}
                  </div>
                </div>
              ))
            ) : (
              <span>NO ACCEPTED REQUEST YET</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Requests;
