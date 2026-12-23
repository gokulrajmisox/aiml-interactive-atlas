import React from "react";
import SearchPathLab from "./SearchPathLab";
import MinimaxGameLab from "./MinimaxGameLab";
import BayesLab from "./BayesLab";
import GradientDescentLab from "./GradientDescentLab";
import LinearRegressionLab from "./LinearRegressionLab";
import NeuralNetworkLab from "./NeuralNetworkLab";
import KMeansLab from "./KMeansLab";
import QLearningLab from "./QLearningLab";

export default function LessonLabPicker({ topic }) {
  if (!topic) return null;
  const slug = `${topic.slug} ${topic.title}`.toLowerCase();

  if (/(adversarial|game|minimax|alpha-beta)/.test(slug)) return <MinimaxGameLab />;
  if (/(reinforcement|q-learning|mdp|policy)/.test(slug)) return <QLearningLab />;
  if (/(k-means|clustering|mixture|unsupervised|knn|nearest)/.test(slug)) return <KMeansLab />;
  if (/(neural|deep|mlp|perceptron|activation|backprop)/.test(slug)) return <NeuralNetworkLab />;
  if (/(gradient|optimis|optimiz|loss|preprocessing|feature|probability)/.test(slug) && topic.unit === 3) {
    return <GradientDescentLab />;
  }
  if (/(linear-regression|regression|regularis|overfitting|svm|support-vector|logistic|decision-tree)/.test(slug)) {
    return <LinearRegressionLab />;
  }
  if (/(bayes|probab|inference|network|logic)/.test(slug) || topic.unit === 2) {
    return <BayesLab />;
  }
  if (topic.unit === 1) return <SearchPathLab />;
  if (topic.unit === 3) return <NeuralNetworkLab />;
  if (topic.unit === 4) return <LinearRegressionLab />;
  return <KMeansLab />;
}
