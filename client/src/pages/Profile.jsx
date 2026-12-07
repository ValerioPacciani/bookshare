import { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";

import axiosClient from "../api/axiosConfig";
import { CircleQuestionMark , Pencil} from "lucide-react";
import GenericDataCard from "../components/GenericDataCard";
import BadgeViewer from "../components/BadgeViewer";

import {
  ResponsiveContainer,
  Pie,
  PieChart,
  Cell,
  Legend,
  Tooltip,
} from "recharts";
import { ExternalLink } from "lucide-react";

//colori per le pieChart
const COLORS = [
  "#36A2EB", // Blu
  "#FF6384", // Rosso
  "#FFCE56", // Giallo
  "#4BC0C0", // Verde acqua
  "#9966FF", // Viola
  "#FF9F40", // Arancione
  "#C7C7C7", // Grigio chiaro
  "#5366FF", // Blu scuro
  "#FF63FF", // Magenta
  "#2ECC71", // Verde smeraldo
  "#E74C3C", // Corallo / Rosso scuro
  "#3498DB", // Celeste
  "#9B59B6", // Lilla
  "#F1C40F", // Oro / Giallo scuro
  "#1ABC9C", // Turchese
  "#E67E22", // Carota
  "#95A5A6", // Grigio ardesia
  "#34495E", // Blu notte
  "#D35400", // Zucca
  "#27AE60", // Verde foresta
];
const GENRESCOLORS = [
  "#9B59B6", // Lilla
  "#F1C40F", // Oro / Giallo scuro
  "#1ABC9C", // Turchese
  "#E67E22", // Carota
  "#95A5A6", // Grigio ardesia
  "#34495E", // Blu notte
  "#D35400", // Zucca
  "#27AE60", // Verde foresta
  "#E74C3C", // Corallo / Rosso scuro
  "#3498DB", // Celeste
];

// CARD GRAFICA
function DataHolder({ data, description }) {
  return (
    <div className="flex flex-col items-center h-32 w-full border rounded-2xl border-gray-600  bg-pink-100">
      <div className="mt-2 p-1 font-bold text-slate-600">
        <span>{description}</span>
        
      </div>
      <div className="mt-2 p-1 font-extrabold text-3xl text-slate-800">
        <span>{data}</span>
      </div>
    </div>
  );
}

const Profile = () => {


  const [years, setYears] = useState();
  //funzione per il calolo dei dati :
  function calculateYear(isoString) { //isostring è il fomrmato presente in mogodb
  const data = new Date(isoString);
  const oggi = new Date();

  let years = oggi.getFullYear() - data.getFullYear();

  const differenzaMesi = oggi.getMonth() - data.getMonth();
  if (
    differenzaMesi < 0 ||
    (differenzaMesi === 0 && oggi.getDate() < data.getDate())
  ) {
    years--;
  }

  return years;
}


  const inputRef = useRef(null)
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState({});
  const [booksStatData, setBooksStatData] = useState({});

  const updateImage = async(e) => {
    const avatar_image = e.target.files?.[0];
    console.log(avatar_image)
    if (!avatar_image) {
      return null
    }
    const formData = new FormData();
    formData.append("avatar_image", avatar_image);
    
    try {
      const updateImage = await axiosClient.put("/api/user/update",formData)
      return (updateImage.data)

    } catch(e){
      console.log(e?.response.data.message)
    }

  }

  async function fetchUserData() {
    try {
      const resp = await axiosClient.get("/api/user/data");
      const bookStatResp = await axiosClient.get("api/books/stats");


      
      setProfileData(resp.data);
      const years = calculateYear(resp.data.createdAt)
      setYears(years)
      console.log("pp",resp.data);
      console.log("book",bookStatResp.data);
      setBooksStatData(bookStatResp.data);

      console.log("data",resp.data?.createdAt)
    } catch (e) {
      console.log("errore nel fetch dei dati dell user: ", e.message);
    }
  }

  useEffect(() => {
    fetchUserData();
  }, []);

  console.log(profileData);
  console.log(booksStatData.number_of_categories);
  console.log("Valore telegram:", profileData?.exernal_link?.telegram);
  

  return (
    <div>
      <Navbar></Navbar>
      <div className="mt-12 h-full bg-slate-200 max-w-7xl mx-auto p-6 flex flex-col items-center rounded-2xl border border-gray-800">
        <div className="grid grid-cols-2 gap-2">
          <div className=" group relative col-1 m-4 w-48 h-48 bg-slate-500 rounded-2xl overflow-hidden border border-gray-600">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={updateImage}
              className="hidden"
            />
            <div 
             onClick = {() =>inputRef.current?.click()}
            className="opacity-0 group-hover:opacity-80 flex flex-col  items-center justify-center absolute bottom-0 right-0 border cursor-pointer transition-all border-dashed rounded-tl-2xl h-1/4 w-1/4 bg-slate-300">
            <Pencil></Pencil>
            <span className="text-sm">
              modify
            </span>
            </div>
            <img
              className="object-cover w-full h-full "
              src={profileData?.avatar}
            ></img>
            
             
          
          </div>
          <div className="col-2 m-4 pl-12  flex flex-col justify-evenly">
            <span className="font-bold text-4xl">
              {profileData?.display_name}
            </span>
            <span className="font-bold text-2xl">{profileData?.name}</span>
            <span className="font-bold text-2xl">{profileData?.surname}</span>
            <span className="font-light  text-gray-800">
              {profileData?.email}
            </span>
          </div>
        </div>
         <BadgeViewer loanNumber={profileData?.loans_sended_completed} bookNumber={booksStatData?.total_books} years = {years} trustiness={profileData?.trust_index}></BadgeViewer>
        <div className="mt-4 w-full h-16">
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
               <CircleQuestionMark className="cursor-pointer"
               onClick={() => navigate("/faq")}></CircleQuestionMark>
              <span className="text-2xl">
                Trustiness score
              </span>
              <span className="text-3xl font-bold">
                {"    " + profileData?.trust_index + "%"}
              </span>
            </div>
            <div className="bg-red-200 w-full h-4 p-0.5 rounded-xl flex flex-row items-center">
              <div
                className={`bg-green-500 h-full rounded-xl`}
                style={{ width: `${profileData?.trust_index}%` }}
              >
                {/* sono costretto ad usare style, il tailwind non puo gestire dati dinamici */}
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-4 mt-4 gap-4 w-full">
          {/* prima riga Loans */}
          <DataHolder
            data={profileData?.loans_recieved ?? "dati mancanti"}
            description="Richieste ricevute:"
          ></DataHolder>

          <DataHolder
            data={profileData?.loans_recieved_completed ?? "dati mancanti"}
            description="Richieste ricevute e accettate:"
          ></DataHolder>

          <DataHolder
            data={profileData?.loans_sended ?? "dati mancanti"}
            description="Richieste mandate:"
          ></DataHolder>

          <DataHolder
            data={profileData?.loans_sended_completed ?? "dati mancanti"}
            description="Richieste mandate e confermate:"
          ></DataHolder>

          {/* seconda riga, statistiche */}
          <DataHolder
            data={booksStatData?.total_books ?? "dati mancanti"}
            description={"numero di libri totali"}
          ></DataHolder>
          <DataHolder
            data={booksStatData?.total_books_on_share ?? "0"}
            description={"Shared Books"}
          ></DataHolder>
          <DataHolder
            data={booksStatData?.total_read_books ?? "0"}
            description={"Read Books"}
          ></DataHolder>
          <DataHolder
            data={
              `${booksStatData?.reading_percentage_average}%` ?? "0"
            }
            description={"Average reading percentage"}
          ></DataHolder>

          {/* terza riga grafici */}
          <div className="h-86 col-span-2 flex flex-col justify-center items-center border border-black rounded-2xl mt-3">
            <span className="font-bold text-2xl text-gray-800">
              Distribution of books by categories
            </span>
            <div className="flex-1 w-full min-h-0 ">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={booksStatData?.number_of_categories}
                    cx="50%" // Centro
                    cy="50%"
                    dataKey="total"
                    nameKey="_id"
                    innerRadius={50} // Se metti 0 è una torta piena,
                    outerRadius={100} // Grandezza della torta
                    paddingAngle={4} // Spazio tra una fetta e l'altra
                  >
                    {booksStatData?.number_of_categories?.map(
                      (entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ),
                    )}
                    <Legend></Legend>
                    <Tooltip></Tooltip>
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/*SECONDO GRAFICO*/}
          <div className="h-86 col-span-2 flex flex-col justify-center items-center border border-black rounded-2xl mt-3">
            <span className="font-bold text-2xl text-gray-800">
              Distribution of books by genre
            </span>
            <div className="flex-1 w-full min-h-0 ">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={booksStatData?.number_of_genres}
                    cx="50%" // Centro
                    cy="50%"
                    dataKey="total"
                    nameKey="_id"
                    innerRadius={50} // Se metti 0 è una torta piena,
                    outerRadius={100} // Grandezza della torta
                    paddingAngle={4} // Spazio tra una fetta e l'altra (
                  >
                    {booksStatData?.number_of_genres?.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={GENRESCOLORS[index % COLORS.length]}
                      />
                    ))}
                    <Legend></Legend>
                    <Tooltip></Tooltip>
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/*Informazioni Personali */}
        <div className="flex flex-row w-full mt-16 justify-around">
          <a
            href={profileData?.external_links?.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-row items-center hover:text-blue-600 transition-colors cursor-pointer"
          >
            <div className="flex flex-row">
              <svg
                className="w-6 h-6 fill-current"
                role="img"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <title>Instagram</title>
                <path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" />
              </svg>
              <span className="pl-3">
                {profileData?.external_links?.instagram}
              </span>
            </div>
          </a>
          <a
            href={profileData?.external_links?.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-row items-center hover:text-blue-600 transition-colors cursor-pointer"
          >
            <div className="flex flex-row">
              <svg
                className="w-6 h-6 fill-current"
                role="img"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <title>Facebook</title>
                <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
              </svg>
              <span className="pl-3">
                {profileData?.external_links?.facebook}
              </span>
            </div>
          </a>
          <a
            href={profileData?.external_links?.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-row items-center hover:text-blue-600 transition-colors cursor-pointer"
          >
            <div className="flex flex-row">
              <svg
                className="w-6 h-6 fill-current"
                role="img"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <title>WhatsApp</title>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              <span className="pl-3">
                {profileData?.external_links?.whatsapp}
              </span>
            </div>
          </a>
          <a
            href={profileData?.external_links?.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-row items-center hover:text-blue-600 transition-colors cursor-pointer"
          >
            <div className="flex flex-row">
              <svg
                className="w-6 h-6 fill-current"
                role="img"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <title>Telegram</title>
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
              </svg>
              <span className="pl-3 text-black">
                {profileData?.external_links?.telegram}
              </span>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};
export default Profile;
