import { MapContainer } from "react-leaflet/MapContainer";
import { TileLayer } from "react-leaflet/TileLayer";
import { useMap } from "react-leaflet/hooks";
import { Marker } from "react-leaflet/Marker";
import { Popup } from "react-leaflet/Popup";
import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import { useState } from "react";
import { useEffect,useRef } from "react";
import axiosClient from "../api/axiosConfig";
import Bookcard from "../components/Bookcard";
import Navbar from "../components/Navbar";
import { divIcon } from "leaflet";
import BottomBar from "../components/BottomBar";
import {Search} from "lucide-react"

var greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});






const Map = () => {

  const mapRef = useRef(null); //devo per forza usare la ref, altrimenti leaflet non si aggiorna, (scarica i dati all inizio e basta)
   

  const [userPosition, setUserPosition] = useState([]);
  const [nearUsers, setNearUsers] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [sharedBooks, setSharedBooks] = useState([]);
  const [ready, setReady] = useState(false);
  const [radius, setRadius] = useState(parseInt(1000000));
  const [isActive,setIsActive] = useState(false);
  

  //Stati per la barra di ricerca:

  const [searchInput,setSearchInput] = useState("");
  const[nearbyBooks,setNearbyBooks] = useState([]); //libri vicini, fetcho all inizio
  const[filtBooks,setFiltBooks] = useState([]);
  


  async function fetchNearbyBooks() {
    try {
      const resp = await axiosClient.get("/api/books/nearbybooks",{params: {
        radius
      }})

      console.log("libri vicini",resp.data);
      setNearbyBooks(resp.data);



    } catch (e){
      console.log(e.response.data.message)
    } 
  }
  async function onMarkerClicked(id) {
    try {
      const resp = await axiosClient.get("/api/books/onShare/" + id); //id dell'utente che ho clickato
      const aUser = nearUsers.filter((user) => user._id.toString() === id.toString());
      setActiveUser(aUser[0]);
      setSharedBooks(resp.data);
      setIsActive(prev => !prev);
      console.log("sharedBooks",resp.data)
      console.log("sharedBooks", sharedBooks);
    } catch (error) {
      console.log("errore nel fetch dei libri dell utente", id);
    }
  }
  
  async function onRequestLoan(bookId) {
    try {
      const resp = await axiosClient.post("api/loans/" + bookId)
      console.log(resp.data) 
    } catch (error) {
      console.log(error.response.data.message)
    }
  }

  //funzione per aggiornare la mappa
  const updateMap = (book) => {
    
   mapRef.current?.flyTo(book,16);

  }
  
  //funzione per la ricerca dei libri
  const searchBooks = () => {
    if (searchInput === "" ){
      return;
    }  else {
      const userinput = searchInput.trim().toLowerCase();
      const filteredbooks = nearbyBooks.filter((book) => {
      const title = book.title.trim().toLowerCase();
      return title.includes(userinput);
      
      });
      setFiltBooks(filteredbooks);

  }
}



  async function fetchUserLocation() {
    try {
      //await new Promise((resolve) => setTimeout(resolve, 3000)); //Test of the delay
      const resp = await axiosClient.get("/api/user/userlocation");
      console.log("heydata: ", resp.data.coordinates);
      setUserPosition(resp.data.coordinates);
     
    } catch (error) {
      console.log("errore nello scaricamento della posizione");
    } finally {
      setReady(true);
    }
  }

  async function fetchNearUsers() {
    try {
      const resp = await axiosClient.get("api/books/near", {
        params: {
          radius, //radius : radius
        },
      });
      setNearUsers(resp.data);
    } catch (error) {
      console.log("nessun utente trovato");
    }
  }

  useEffect(() => {
    fetchNearbyBooks();
    fetchUserLocation();
    fetchNearUsers();
  }, []);
  useEffect(() => {
    searchBooks();
  }, [searchInput]);

 


  console.log("utenti;", nearUsers);

  //SE NON HO ANCORA I DATI PRONTI
  if (!ready) {
    return (
      <div>
        <p>scaricamento dati...</p>
      </div>
    );
  } else {
    return (

      <div className="flex-flex-col h-screen overflow-hidden">
        <Navbar>
        </Navbar>
       <div className="relative h-full w-full">
       
        <MapContainer
          ref={mapRef}
          center={userPosition}
          zoom={16}
          style={{ height: "100% ", }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {nearUsers.map((u) => {
            console.log("utente", u.name)
            console.log("avatar", u.avatar)

            return (<Marker
              eventHandlers={{
                click: () => onMarkerClicked(u._id),
                mouseover: (e) => { e.target.openPopup(); },
                mouseout: (e) => { e.target.closePopup(); }
              }}

              key={u._id}
              position={[u.location.coordinates[0], u.location.coordinates[1]]}>
              <Popup closeButton={false} autoPan={false} className="popup-custom">
                <div className="flex flex-col items-center justify-center">
                  {(u.display_name) ? u.display_name : u.name}
                  <div className="flex items-center justify-center border border-black rounded-full h-12 w-12 overflow-hidden">
                    <img src={u?.avatar}>
                    </img>
                  </div>
                </div>
              </Popup>
            </Marker>)
          })}
          <Marker position={userPosition}


            icon={greenIcon}
            eventHandlers={{
              mouseover: (e) => { e.target.openPopup(); },
              mouseout: (e) => { e.target.closePopup(); }
            }}>
            <Popup closeButton={false} autoPan={false} className="popup-custom">
              <div className="flex flex-col items-center justify-center">
                You
              </div>
            </Popup>
          </Marker>
          
        </MapContainer>
  
       <div className="absolute top-0 border-2 border-black left-1/2 gap-2 -translate-x-1/2 rounded-xl h-8 mt-2 bg-white flex flex-row z-1000 items-center justify-center">
  <Search className="h-5 w-5 text-slate-500" />
  <input
    onChange={(e) => setSearchInput(e.target.value)}
    type="text"
    placeholder="Search"
    className="appearance-none outline-none"
  />

    {!searchInput === ""> 0 && (
      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-full flex flex-col bg-gray-100 border-black border-2 rounded-xl overflow-hidden">
        {filtBooks.map((book) => (
          <div
          onClick={() => updateMap(book.owner.location.coordinates)}
          className="hover:bg-gray-300 cursor-pointer border-b last:border-b-0 border-black px-2 py-1" key={book._id}>
            <h3>{book.title}</h3>
        </div>
      ))}
    </div>  
  )}
</div>
        </div>
            
        <BottomBar onClose= {() => setIsActive(prev => !prev)}onRequestLoan = {onRequestLoan} sharedBooks = {sharedBooks} isActive = {isActive} activeUser= {activeUser}></BottomBar>
      </div>
      
    );
  }
};

export default Map;
