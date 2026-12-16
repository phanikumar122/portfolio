import { Blocks, Bot, Braces, Cable, GitBranch, Layers3, Network, PlugZap, ScanText, ShieldCheck, Sparkles, Workflow, Wrench } from 'lucide-react'
import java from '../assets/technology/java.svg'
import cpp from '../assets/technology/cpp.svg'
import python from '../assets/technology/python.svg'
import javascript from '../assets/technology/javascript.svg'
import figma from '../assets/technology/figma.svg'
import node from '../assets/technology/nodejs.svg'
import express from '../assets/technology/express.svg'
import spring from '../assets/technology/spring.svg'
import mongo from '../assets/technology/mongodb.svg'
import mysql from '../assets/technology/mysql.svg'
import aws from '../assets/technology/aws.svg'
import docker from '../assets/technology/docker.svg'
import linux from '../assets/technology/linux.svg'
import git from '../assets/technology/git.svg'
import kafka from '../assets/technology/kafka.svg'

const brands: Record<string, string> = {
  Java: java, 'C++': cpp, Python: python, JavaScript: javascript, Figma: figma,
  'Node.js': node, 'Express.js': express, 'Spring Boot': spring, MongoDB: mongo,
  MySQL: mysql, AWS: aws, Docker: docker, Linux: linux, Git: git, 'Apache Kafka': kafka,
}
const concepts: Record<string, typeof Blocks> = {
  'Interface Design Principles': Layers3, 'REST APIs': Braces, 'CI/CD': GitBranch,
  'System Design': Network, Microservices: Blocks, Security: ShieldCheck,
  'Real-time services': Cable, 'LLM integration': Bot,
  'Retrieval-Augmented Generation (RAG)': ScanText, 'Prompt Engineering': Sparkles,
  'Tool Calling': Wrench, 'Unified API Endpoints': PlugZap,
  'Running Benchmarks': Blocks, 'Workflow Automation': Workflow,
}

/** Official brand artwork for products; semantic symbols for engineering practices. */
export function TechnologyIcon({ name }: { name: string }) {
  const brand = brands[name]
  if (brand) return <img className="technology-icon" src={brand} alt="" width={28} height={28} loading="lazy" aria-hidden="true" />
  const Icon = concepts[name] ?? Blocks
  return <Icon className="technology-icon concept-icon" size={24} aria-hidden="true" />
}
