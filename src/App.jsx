import React from 'react'
import PizzaOrderingApp from './pages/PizzaOrderingApp'
import { Route, Routes } from 'react-router-dom'
import Cart from './pages/Cart'
import ThankYou from './pages/ThankYou'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={ 
   <PizzaOrderingApp /> } />
     <Route path="/cart" element={ 
   <Cart /> } />
     <Route path="/thanks" element={ 
   <ThankYou /> } />
    </Routes>

  )
}

export default App
