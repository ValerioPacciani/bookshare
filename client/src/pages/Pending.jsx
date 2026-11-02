//Pagina per la modifica e la visione delle loan accettate/In pending

import { useEffect, useState } from "react";
import axiosClient from "../api/axiosConfig";
import LoanCard from "../components/LoanCard";
import Navbar from "../components/Navbar";

const Pending = () => {

    const [sentLoans, setSentLoans] = useState([]);
   const [recievedLoans,setRecievedLoans] = useState([])


  const fetchLoansDataRecieved = async () => {
    try {
      const loanResp = await axiosClient.get("api/loans/recevied");
      console.log("Recieved", loanResp.data);
      setRecievedLoans(loanResp.data)
    } catch (e) {
      console.log(e.message);
    }
  };

  const fetchLoansDataSend = async () => {
    try {
      const loanResp = await axiosClient.get("api/loans/");
      console.log(loanResp.data);
      setSentLoans(loanResp.data)
    } catch (e) {
      console.log(e.message);
    }
  };

  useEffect(() => {
    fetchLoansDataSend();
    fetchLoansDataRecieved();
  }, []);
  return (
    <div>
      <Navbar></Navbar>
      <div className="grid grid-cols-2">
        <div className=" flex flex-row">
            {sentLoans?.map((loan, index) => (
                <LoanCard></LoanCard>
            ))}
          <LoanCard></LoanCard>
        </div>
      </div>
      hello
    </div>
  );
};

export default Pending;
