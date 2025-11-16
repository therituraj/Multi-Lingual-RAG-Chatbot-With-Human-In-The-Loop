import { NavLink } from "react-router-dom"

function Home() {

  return (
    <>
    <NavLink to="/login">
    
     <h1 className="text-3xl font-bold underline">    Go to login  </h1>
    </NavLink>
    </>
  )
}

export default Home
