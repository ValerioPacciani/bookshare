//Pagina per la modifica e la visione delle loan accettate/In pending

import { useEffect, useState } from "react";
import axiosClient from "../api/axiosConfig";
import LoanCard from "../components/LoanCard";
import Navbar from "../components/Navbar";



const Pending = () => {
  const [sentLoans, setSentLoans] = useState([]);
  const [recievedLoans, setRecievedLoans] = useState([]);
  const [refetch, setRefetch] = useState(false)

  const userId  = localStorage.getItem("user").replaceAll('"', ''); //devo togliere le virgolette
  console.log("user: " ,userId)




  const fetchLoansDataRecieved = async () => {
    try {
      const loanResp = await axiosClient.get("api/loans/recevied");
      console.log("data" , loanResp.data)
      const dRec = loanResp.data.filter((loan) => loan.status !== "pending");
      console.log("filtered Recieved", dRec);
      setRecievedLoans(dRec);
    } catch (e) {

      console.log(e.message);
    }
  };

  const fetchLoansDataSend = async () => {  
    try {
      const loanResp = await axiosClient.get("api/loans/");
      console.log(loanResp.data);
      //setSentLoans(loanResp.data)

      const dSent = loanResp.data.filter((loan) => loan.status !== "pending");

      setSentLoans(dSent);
      console.log("filtered sent", dSent);
    } catch (e) {
      console.log(e.message);
    }
  };

  useEffect(() => {
    fetchLoansDataSend();
    fetchLoansDataRecieved();
  }, [refetch]);

  

  return (
    
    <div>
      <Navbar></Navbar>
      <div className="mt-12 h-full bg-slate-200 max-w-[95%] mx-auto p-6 flex flex-col items-center rounded-2xl border border-gray-800">
      <div className="flex flex-col items-center justify-center gap-2">
        <div className = "w-full flex flex-col items-center justify-center gap-4">
          <span>
            Pending Loans
          </span>
          {sentLoans.map((loan,index) => {
            {console.log("senderId:" ,loan.senderId._id)}
             {console.log("recieverId:" ,loan.ownerId)}
            return(
              
              <LoanCard 
              sen = {userId == loan.senderId._id} //mando la LOAN non il libro
              rec = {userId == loan.ownerId._id}
              key =  {index}
              Sender = {loan.senderId}
              Reciever = {loan.ownerId}
              Book ={loan.bookId}
              confirmedByRec={loan.recieverTaken}
              confirmedByBookSender={loan.senderDelivered}
              reFetch={() => setRefetch((prev) => !prev)}
              Shipping = {loan.decided_shipping_method}
              id = {loan._id}
              />
            )
          })}

          {recievedLoans.map((loan,index) => {
            return(
              <LoanCard 
              sen = {userId == loan.senderId._id} //mando la LOAN non il libro
              rec = {userId == loan.ownerId._id}
              confirmedByBookSender={loan.senderDelivered}
              confirmedByRec={loan.recieverTaken}
              reFetch={() => setRefetch((prev) => !prev)}
              key =  {index}
              Sender = {loan.senderId}
              Reciever = {loan.ownerId}
              Book ={loan.bookId}
              Shipping = {loan.decided_shipping_method}
              id = {loan._id}/>
            )
          })}


        </div>
      </div>
  </div>
  </div>
  )
}

export default Pending;
