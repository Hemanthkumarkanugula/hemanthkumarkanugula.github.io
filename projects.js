// List projects in display order, with the most important first. Use an existing category or add one.
// Add projects by copying an entry into this list. The gallery updates categories, counts and pagination automatically.
// Each entry needs a name, description, tools, task, work and result.
// A GitHub repo, a custom diagram and the load balancer simulation are optional.
const projects = [
  {
    category: 'AWS',
    name: 'EC2 Auto Scaling & ALB',
    description: 'Investigated an HTTP 502 error and verified how a load balancer distributed requests across EC2 instances.',
    tools: ['EC2', 'ALB', 'Auto Scaling'],
    diagram: {t:'117,179,255',source:['cloud','Request'],center:['branch','ALB'],targets:[['server','EC2 A'],['server','EC2 B'],['server','EC2 C']]},
    simulation: "round-robin",
    task: 'I needed a single address for a group of web servers, even as the number of instances changed.',
    work: 'I created an EC2 launch template, configured Apache to display the instance hostname, and attached an Auto Scaling group to a load balancer target group. I set the health check path to the home page.',
    result: 'After troubleshooting a 502 response, I checked target health and requested the load balancer DNS name. The hostnames on the returned pages let me identify which instances were handling requests.'
  },
  {
    category: 'Containers',
    name: 'Kubernetes rollout recovery',
    description: 'Scaled an Apache Deployment, recovered from a failed rollout, and tested service discovery on Minikube.',
    tools: ['Kubernetes', 'Minikube', 'BusyBox'],
    diagram: {t:'181,155,255',source:['linux','kubectl'],center:['kube','Deployment'],targets:[['cube','Pod 1'],['cube','Pod 2'],['cube','Pod 3']]},
    task: 'I wanted to see how Kubernetes handles a failed image update and how to restore a working version of the application.',
    work: 'I scaled Apache from three to five Pods and back to three. I then used an invalid image tag, investigated the ImagePullBackOff status, and rolled the Deployment back to its working revision.',
    result: 'I checked that the replacement Pods were running. From a BusyBox client, I resolved the Service alias and successfully fetched the Apache page on port 8080. I also compared the Pod logs after 30 requests to see how traffic was distributed.'
  },
  {
    category: 'CI/CD',
    name: 'PaymentPe CI/CD pipeline',
    description: 'Automated deployment from GitHub to Apache with a Jenkins pipeline that checks files before release.',
    tools: ['Jenkins', 'GitHub', 'rsync', 'Apache'],
    diagram: {t:'96,224,210',source:['github','GitHub'],center:['branch','Jenkins'],targets:[['server','Apache']]},
    task: 'I wanted a repeatable way to deploy PaymentPe without copying the website files by hand after every change.',
    work: 'I split the Jenkins pipeline into checkout, validation, and deployment stages. After checking the files from GitHub, Jenkins used rsync to copy them into the Apache web directory.',
    result: 'When the deployment failed, I traced the error to directory permissions. I corrected access for Jenkins, ran the pipeline again, and opened the deployed page to verify that Apache served it.',
    repo: 'https://github.com/Hemanthkumarkanugula/PaymentPe'
  },
  {
    category: 'Containers',
    name: 'Docker image publishing',
    description: 'Used Jenkins to build, tag, and verify a container image before publishing it to Docker Hub.',
    tools: ['Docker', 'Jenkins', 'Docker Hub'],
    diagram: {t:'97,191,255',source:['code','Build'],center:['docker','Image'],targets:[['cloud','Docker Hub']]},
    task: 'I wanted Jenkins to publish a versioned image from a Dockerfile without storing the Docker Hub token in the repository.',
    work: 'The pipeline checked out the source, built the movies:v1 image, and tagged it for my paymovies repository. I used Jenkins credentials for registry access and added an image inspection step before the push.',
    result: 'The build initially failed because the Jenkins service account could not access the Docker socket. After correcting the account permissions, I reran the pipeline and confirmed the push to Docker Hub.'
  },
  {
    category: 'Automation',
    name: 'Ansible server automation',
    description: 'Configured a control node and automated package installation on Ubuntu hosts using Ansible playbooks.',
    tools: ['Ansible', 'Ubuntu', 'YAML'],
    diagram: {t:'255,164,135',source:['file','Playbook'],center:['ansible','Ansible'],targets:[['linux','Host 1'],['linux','Host 2']]},
    task: 'I wanted to manage package installation on multiple Ubuntu hosts from a single control node.',
    work: 'I defined the managed hosts in an inventory and used the Ansible apt module in a YAML playbook to install the tree utility. When the playbook failed to parse, I used the reported line numbers to correct the indentation.',
    result: 'The corrected playbook ran from the control node and installed the package on the managed hosts. I could reuse the inventory and playbook for subsequent runs.'
  },
  {
    category: 'AWS',
    name: 'SkillForge on EC2',
    description: 'Wrote a Bash script to install Apache and deploy SkillForge from GitHub to an Ubuntu EC2 instance.',
    tools: ['EC2', 'Bash', 'Git', 'Apache'],
    diagram: {t:'248,198,110',source:['github','GitHub'],center:['linux','Bash'],targets:[['server','EC2']]},
    task: 'I wanted to recreate the SkillForge website on an Ubuntu instance with one setup script.',
    work: 'I wrote an install script to install Apache, clone the SkillForge repository, and copy the HTML, CSS, and JavaScript files into the web root.',
    result: 'I checked the Apache response and verified that the site loaded with its styles and scripts. I repeated the deployment to check that the setup worked a second time.',
    repo: 'https://github.com/Hemanthkumarkanugula/Skillforge'
  }
];
