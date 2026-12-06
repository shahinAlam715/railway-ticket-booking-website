import { trainCollection, type Train } from "./train.model"

const loadallTrain = async(): Promise<Train[]>=>{
  const cusor = trainCollection.find()
    return cusor.toArray()
}

export default {
    loadallTrain
}


   
